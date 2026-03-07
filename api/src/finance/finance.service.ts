
import { Injectable, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CreateExpenseDto } from './dto/create-expense.dto';

@Injectable()
export class FinanceService {
    constructor(private readonly supabase: SupabaseService) { }

    async createExpense(officeId: string, userId: string, dto: CreateExpenseDto) {
        const { data, error } = await this.supabase.getClient()
            .from('expenses')
            .insert({
                office_id: officeId,
                created_by: userId,
                ...dto
            })
            .select()
            .single();

        if (error) throw new BadRequestException('Failed to create expense: ' + error.message);
        return data;
    }

    async getExpenses(officeId: string, filters: any) {
        let query = this.supabase.getClient()
            .from('expenses')
            .select('*')
            .eq('office_id', officeId);

        if (filters.start_date) query = query.gte('date', filters.start_date);
        if (filters.end_date) query = query.lte('date', filters.end_date);
        if (filters.category) query = query.eq('category', filters.category);

        const { data, error } = await query.order('date', { ascending: false });
        if (error) throw error;
        return data || [];
    }

    async generateOwnerStatement(officeId: string, userId: string, params: { propertyId: string, startDate: string, endDate: string, ownerId: string }) {
        const supabase = this.supabase.getClient();

        // 1. Get Property Info (for commission %)
        const { data: property } = await supabase.from('properties').select('management_fee_pct').eq('id', params.propertyId).single();
        const feePct = property?.management_fee_pct || 0;

        // 2. Calculate Income (Paid Rent)
        const { data: income } = await supabase
            .from('rental_payments')
            .select('amount_paid')
            .eq('property_id', params.propertyId)
            .eq('status', 'paid')
            .gte('paid_at', params.startDate)
            .lte('paid_at', params.endDate);

        const totalIncome = (income || []).reduce((sum, r) => sum + Number(r.amount_paid || 0), 0);

        // 3. Calculate Expenses (Linked to Property)
        const { data: expenses } = await supabase
            .from('expenses')
            .select('amount')
            .eq('property_id', params.propertyId)
            .gte('date', params.startDate)
            .lte('date', params.endDate);

        const totalExpenses = (expenses || []).reduce((sum, e) => sum + Number(e.amount || 0), 0);

        // 4. Calculate Net
        const feeAmount = (totalIncome * feePct) / 100;
        const netPayout = totalIncome - totalExpenses - feeAmount;

        // 5. Save Statement
        const { data: statement, error } = await supabase
            .from('owner_statements')
            .insert({
                office_id: officeId,
                owner_id: params.ownerId,
                property_id: params.propertyId,
                period_start: params.startDate,
                period_end: params.endDate,
                total_income: totalIncome,
                total_expenses: totalExpenses,
                management_fee_amount: feeAmount,
                management_fee_pct: feePct,
                net_payout: netPayout,
                status: 'draft',
                created_by: userId
            })
            .select()
            .single();

        if (error) throw new BadRequestException('Failed to generate statement: ' + error.message);
        return statement;
    }

    async getPnL(officeId: string, startDate?: string, endDate?: string) {
        const supabase = this.supabase.getClient();

        // 1. Fetch Revenue (Paid Rental Payments)
        let revQuery = supabase
            .from('rental_payments')
            .select('amount_paid, paid_at')
            .eq('office_id', officeId)
            .eq('status', 'paid');

        if (startDate) revQuery = revQuery.gte('paid_at', startDate);
        if (endDate) revQuery = revQuery.lte('paid_at', endDate);

        const { data: revenueData } = await revQuery;

        // 2. Fetch Expenses
        let expQuery = supabase
            .from('expenses')
            .select('amount, date, category')
            .eq('office_id', officeId);

        if (startDate) expQuery = expQuery.gte('date', startDate);
        if (endDate) expQuery = expQuery.lte('date', endDate);

        const { data: expenseData } = await expQuery;

        // 3. Calculate Totals
        const totalRevenue = (revenueData || []).reduce((sum, r) => sum + Number(r.amount_paid || 0), 0);
        const totalExpenses = (expenseData || []).reduce((sum, e) => sum + Number(e.amount || 0), 0);
        const netProfit = totalRevenue - totalExpenses;

        // 4. Group by Category (Expenses)
        const expensesByCategory = (expenseData || []).reduce((acc, curr) => {
            acc[curr.category] = (acc[curr.category] || 0) + Number(curr.amount || 0);
            return acc;
        }, {} as Record<string, number>);

        return {
            period: { start: startDate || 'All Time', end: endDate || 'Now' },
            totalRevenue,
            totalExpenses,
            netProfit,
            profitMargin: totalRevenue ? (netProfit / totalRevenue) * 100 : 0,
            expensesByCategory
        };
    }
}
