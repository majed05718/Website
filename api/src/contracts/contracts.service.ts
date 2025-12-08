import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';

@Injectable()
export class ContractsService {
    constructor(private readonly supabase: SupabaseService) { }

    async create(officeId: string, officeCode: string, userId: string, dto: CreateContractDto) {
        const contractNumber = await this.generateContractNumber(officeCode);
        const durationMonths = this.calculateDuration(dto.start_date, dto.end_date);

        const { data, error } = await this.supabase.getClient()
            .from('rental_contracts')
            .insert({
                office_id: officeId,
                contract_number: contractNumber,
                property_id: dto.property_id,
                tenant_phone: dto.tenant_phone,
                tenant_name: dto.tenant_name,
                tenant_national_id: dto.tenant_national_id,
                start_date: dto.start_date,
                end_date: dto.end_date,
                duration_months: durationMonths,
                monthly_rent: dto.monthly_rent,
                payment_frequency: dto.payment_frequency,
                deposit_amount: dto.deposit_amount,
                office_commission_rate: dto.office_commission_rate,
                special_terms: dto.special_terms,
                created_by: userId,
                status: 'active'
            })
            .select()
            .single();

        if (error) throw new BadRequestException('فشل إنشاء العقد: ' + error.message);
        return data;
    }

    async findAll(officeId: string, filters: any) {
        let query = this.supabase.getClient()
            .from('rental_contracts')
            .select('*, property:properties(*)')
            .eq('office_id', officeId);

        if (filters.status) query = query.eq('status', filters.status);
        if (filters.property_id) query = query.eq('property_id', filters.property_id);
        if (filters.tenant_phone) query = query.eq('tenant_phone', filters.tenant_phone);

        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        return data || [];
    }

    async findOne(officeId: string, id: string) {
        const { data, error } = await this.supabase.getClient()
            .from('rental_contracts')
            .select('*, property:properties(*)')
            .eq('id', id)
            .eq('office_id', officeId)
            .single();

        if (error || !data) throw new NotFoundException('العقد غير موجود');
        return data;
    }

    async update(officeId: string, id: string, dto: UpdateContractDto) {
        const { data, error } = await this.supabase.getClient()
            .from('rental_contracts')
            .update(dto)
            .eq('id', id)
            .eq('office_id', officeId)
            .select()
            .single();

        if (error) throw new BadRequestException('فشل تحديث العقد: ' + error.message);
        return data;
    }


    // --- Template Management ---

    async createTemplate(officeId: string, userId: string, dto: any) {
        const { data, error } = await this.supabase.getClient()
            .from('contract_templates')
            .insert({
                office_id: officeId,
                created_by: userId,
                ...dto
            })
            .select()
            .single();

        if (error) throw new BadRequestException('فشل إنشاء القالب: ' + error.message);
        return data;
    }

    async getTemplates(officeId: string) {
        const { data, error } = await this.supabase.getClient()
            .from('contract_templates')
            .select('*')
            .eq('office_id', officeId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    }

    async getTemplate(officeId: string, id: string) {
        const { data, error } = await this.supabase.getClient()
            .from('contract_templates')
            .select('*')
            .eq('id', id)
            .eq('office_id', officeId)
            .single();

        if (error || !data) throw new NotFoundException('القالب غير موجود');
        return data;
    }

    async updateTemplate(officeId: string, id: string, dto: any) {
        const { data, error } = await this.supabase.getClient()
            .from('contract_templates')
            .update(dto)
            .eq('id', id)
            .eq('office_id', officeId)
            .select()
            .single();

        if (error) throw new BadRequestException('فشل تحديث القالب: ' + error.message);
        return data;
    }

    async deleteTemplate(officeId: string, id: string) {
        const { error } = await this.supabase.getClient()
            .from('contract_templates')
            .delete()
            .eq('id', id)
            .eq('office_id', officeId);

        if (error) throw new BadRequestException('فشل حذف القالب');
        return { success: true };
    }

    async generateContentFromTemplate(templateId: string, contractData: any) {
        // Fetch template (bypass office check for this internal method or pass officeId)
        const { data: template } = await this.supabase.getClient()
            .from('contract_templates')
            .select('content')
            .eq('id', templateId)
            .single();

        if (!template) throw new NotFoundException('Template not found');

        let content = template.content;

        // Recursive substitution
        const replace = (obj: any, prefix = '') => {
            for (const key in obj) {
                if (typeof obj[key] === 'object' && obj[key] !== null) {
                    replace(obj[key], `${prefix}${key}.`);
                } else {
                    const placeholder = `{{${prefix}${key}}}`;
                    content = content.replace(new RegExp(placeholder, 'g'), String(obj[key] || ''));
                }
            }
        };

        replace(contractData);
        return content;
    }

    // --- Private Helpers ---

    private async generateContractNumber(officeCode: string): Promise<string> {
        const year = new Date().getFullYear();
        const prefix = `CNT-${officeCode}-${year}-`;

        const { data: last } = await this.supabase.getClient()
            .from('rental_contracts')
            .select('contract_number')
            .like('contract_number', `${prefix}%`)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

        let seq = 1;
        if (last) {
            const m = last.contract_number.match(/(\d+)$/);
            if (m) seq = Number(m[1]) + 1;
        }
        return `${prefix}${String(seq).padStart(4, '0')}`;
    }

    private calculateDuration(start: string, end: string): number {
        const s = new Date(start);
        const e = new Date(end);
        return (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
    }
}

