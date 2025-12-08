import { BadRequestException, Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { EncryptionService } from '../common/services/encryption.service';
import slugify from 'slugify';

@Injectable()
export class OnboardingService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly encryption: EncryptionService,
  ) { }

  async verifyCodeAvailable(code: string) {
    const { data } = await this.supabase.getClient()
      .from('offices')
      .select('id')
      .eq('office_code', code)
      .single();

    return { available: !data };
  }

  private generateOfficeCode(name: string): string {
    const eng = slugify(name, { lower: true, strict: true });
    return eng;
  }

  async createOffice(body: { office_name: string; manager_name: string; manager_phone: string; manager_email?: string }) {
    if (!body.office_name || !body.manager_phone) throw new BadRequestException('اسم المكتب ورقم الجوال مطلوبان');

    const code = this.generateOfficeCode(body.office_name);
    const available = await this.verifyCodeAvailable(code);
    if (!available.available) throw new BadRequestException('رمز المكتب مستخدم');

    const { data: savedOffice, error: officeError } = await this.supabase.getClient()
      .from('offices')
      .insert({
        office_code: code,
        office_name: body.office_name,
        max_properties: 1000,
        max_users: 50,
        subscription_plan: 'free',
        whatsapp_phone_number: body.manager_phone, // Use manager_phone as whatsapp
      })
      .select()
      .single();

    if (officeError) throw officeError;

    const { data: manager, error: managerError } = await this.supabase.getClient()
      .from('user_permissions')
      .insert({
        office_id: savedOffice.id,
        user_id: 'pending', // Placeholder until admin approves
        role: 'manager',
        status: 'pending',
        permissions: { all: true },
      })
      .select()
      .single();

    if (managerError) throw managerError;

    // Don't create Supabase Auth user yet - wait for admin approval
    // This fixes the 504 timeout issue

    return {
      success: true,
      office_id: savedOffice.id,
      office_code: savedOffice.office_code,
      message: 'تم استلام طلبك بنجاح. سيتم التواصل معك خلال 3 أيام عمل.'
    };
  }

  async complete(body: { office_id: string; whatsapp_config?: any; subscription_plan?: string }) {
    const { data: office } = await this.supabase.getClient()
      .from('offices')
      .select('*')
      .eq('id', body.office_id)
      .single();

    if (!office) throw new BadRequestException('المكتب غير موجود');

    const updates: any = { onboarding_completed: true };
    if (body.subscription_plan) updates.subscription_plan = body.subscription_plan;
    if (body.whatsapp_config?.access_token) {
      updates.whatsapp_api_token = this.encryption.encrypt(body.whatsapp_config.access_token);
    }
    if (body.whatsapp_config?.api_base_url) updates.whatsapp_api_url = body.whatsapp_config.api_base_url;
    if (body.whatsapp_config?.phone_number) updates.whatsapp_phone_number = body.whatsapp_config.phone_number;
    if (body.whatsapp_config?.phone_number_id) updates.whatsapp_phone_number_id = body.whatsapp_config.phone_number_id;

    const { error } = await this.supabase.getClient()
      .from('offices')
      .update(updates)
      .eq('id', body.office_id);

    if (error) throw error;
    return { success: true };
  }

  async listRequests(status?: 'pending' | 'completed') {
    let query = this.supabase.getClient()
      .from('offices')
      .select('*')
      .order('created_at', { ascending: false });

    if (status === 'pending') {
      query = query.eq('onboarding_completed', false);
    } else if (status === 'completed') {
      query = query.eq('onboarding_completed', true);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  async approveRequest(officeId: string, adminId: string) {
    // Update office to mark as approved
    const { data: office, error } = await this.supabase.getClient()
      .from('offices')
      .update({
        onboarding_completed: true,
        approved_by: adminId,
        approved_at: new Date().toISOString(),
      })
      .eq('id', officeId)
      .select()
      .single();

    if (error) throw error;

    // TODO: Send WhatsApp notification to office manager
    // TODO: Create initial admin user credentials

    return { success: true, office };
  }

  async rejectRequest(officeId: string, reason: string) {
    // You can either delete the office or mark it as rejected
    const { error } = await this.supabase.getClient()
      .from('offices')
      .update({
        status: 'rejected',
        rejection_reason: reason,
        rejected_at: new Date().toISOString(),
      })
      .eq('id', officeId);

    if (error) throw error;

    // TODO: Send WhatsApp notification to office manager about rejection

    return { success: true };
  }
}


