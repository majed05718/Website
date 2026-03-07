'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { financialsApi, FinancialStats, FinancialTransaction } from '@/lib/api/financials';
import { formatCurrency } from '@/lib/utils';
import { Plus, ArrowUpRight, ArrowDownRight, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import { TransactionForm } from '@/components/financials/TransactionForm';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';

export default function FinancialsPage() {
    const [stats, setStats] = useState<FinancialStats | null>(null);
    const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const fetchData = async () => {
        try {
            const today = new Date();
            const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();
            const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString();

            const [statsData, transactionsData] = await Promise.all([
                financialsApi.getStats(firstDay, lastDay),
                financialsApi.getTransactions()
            ]);

            setStats(statsData);
            setTransactions(transactionsData);
        } catch (error) {
            console.error('Failed to fetch financials:', error);
            toast.error('فشل تحميل البيانات المالية');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleTransactionCreated = () => {
        setIsDialogOpen(false);
        fetchData();
        toast.success('تم إضافة المعاملة بنجاح');
    };

    if (loading) return <div className="p-8 text-center">جاري التحميل...</div>;

    return (
        <div className="container mx-auto p-6 space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">الإدارة المالية</h1>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="ml-2 h-4 w-4" />
                            معاملة جديدة
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[600px]">
                        <TransactionForm onSuccess={handleTransactionCreated} />
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">إجمالي الإيرادات</CardTitle>
                        <ArrowUpRight className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{formatCurrency(stats?.total_income || 0)}</div>
                        <p className="text-xs text-muted-foreground">هذا الشهر</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">إجمالي المصروفات</CardTitle>
                        <ArrowDownRight className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{formatCurrency(stats?.total_expense || 0)}</div>
                        <p className="text-xs text-muted-foreground">هذا الشهر</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">صافي الربح</CardTitle>
                        <DollarSign className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${(stats?.net_profit || 0) >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                            {formatCurrency(stats?.net_profit || 0)}
                        </div>
                        <p className="text-xs text-muted-foreground">هذا الشهر</p>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Transactions */}
            <Card>
                <CardHeader>
                    <CardTitle>آخر المعاملات</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {transactions.map((t) => (
                            <div key={t.id} className="flex items-center justify-between p-4 border rounded-lg">
                                <div>
                                    <p className="font-medium">{t.description || 'بدون وصف'}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {new Date(t.transaction_date).toLocaleDateString('ar-SA')} - {t.category?.name}
                                    </p>
                                </div>
                                <div className={`font-bold ${t.category?.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                    {t.category?.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                                </div>
                            </div>
                        ))}
                        {transactions.length === 0 && (
                            <p className="text-center text-muted-foreground py-4">لا توجد معاملات حديثة</p>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
