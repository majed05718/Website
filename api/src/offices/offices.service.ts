import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class OfficesService {
    constructor(private readonly supabase: SupabaseService) { }

    async findByCode(code: string) {
        const { data, error } = await this.supabase.getClient()
            .from('offices')
            .select('id, office_code, office_name, subscription_plan, whatsapp_phone_number, created_at')
            .eq('office_code', code)
            .single();

        if (error || !data) {
            throw new NotFoundException('المكتب غير موجود');
        }

        return data;
    }
}
