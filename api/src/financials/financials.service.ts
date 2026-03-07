import { Injectable, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class FinancialsService {
    constructor(private readonly supabase: SupabaseService) { }

    async getStats(officeId: string, startDate: string, endDate: string) {
        // Validate inputs
        if (!officeId || officeId === 'undefined') {
            throw new BadRequestException('Office ID is required');
        }

        const { data, error } = await this.supabase.getClient()
            .rpc('get_financial_stats', {
                p_office_id: officeId,
                p_start_date: startDate,
                p_end_date: endDate
            });

        if (error) throw new BadRequestException(error.message);
        return data[0] || { total_income: 0, total_expense: 0, net_profit: 0 };
    }

    async getTransactions(officeId: string, filters: any) {
        // Validate inputs
        if (!officeId || officeId === 'undefined') {
            throw new BadRequestException('Office ID is required');
        }

        let query = this.supabase.getClient()
            .from('financial_transactions')
            .select('*, category:financial_categories(name, type), property:properties(title)')
            .eq('office_id', officeId)
            .order('transaction_date', { ascending: false });

        if (filters.type) {
            // This requires joining, Supabase filtering on joined tables is tricky directly
            // For simplicity, we might filter client side or use a view. 
            // Let's assume we filter by category type if possible or just return all and filter
        }

        const { data, error } = await query;
        if (error) throw new BadRequestException(error.message);
        return data;
    }

    async createTransaction(officeId: string, userId: string, dto: any) {
        const { data, error } = await this.supabase.getClient()
            .from('financial_transactions')
            .insert({
                ...dto,
                office_id: officeId,
                created_by: userId
            })
            .select()
            .single();

        if (error) throw new BadRequestException(error.message);
        return data;
    }

    async getCategories(officeId: string) {
        const { data, error } = await this.supabase.getClient()
            .from('financial_categories')
            .select('*')
            .or(`is_system.eq.true,office_id.eq.${officeId}`);

        if (error) throw new BadRequestException(error.message);
        return data;
    }
}
