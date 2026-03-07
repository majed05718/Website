import api from '../api';

export interface FinancialTransaction {
    id: string;
    amount: number;
    type: 'income' | 'expense';
    category: { name: string; type: 'income' | 'expense' };
    transaction_date: string;
    description: string;
    status: 'pending' | 'completed' | 'cancelled';
    property?: { title: string };
}

export interface FinancialStats {
    total_income: number;
    total_expense: number;
    net_profit: number;
}

export const financialsApi = {
    async getStats(startDate: string, endDate: string): Promise<FinancialStats> {
        const response = await api.get('/financials/stats', {
            params: { startDate, endDate }
        });
        return response.data;
    },

    async getTransactions(filters: any = {}): Promise<FinancialTransaction[]> {
        const response = await api.get('/financials/transactions', { params: filters });
        return response.data;
    },

    async createTransaction(data: any): Promise<FinancialTransaction> {
        const response = await api.post('/financials/transactions', data);
        return response.data;
    },

    async getCategories(): Promise<any[]> {
        const response = await api.get('/financials/categories');
        return response.data;
    }
};
