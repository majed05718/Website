'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { financialsApi } from '@/lib/api/financials';
import { toast } from 'sonner';

interface TransactionFormProps {
    onSuccess: () => void;
}

export function TransactionForm({ onSuccess }: TransactionFormProps) {
    const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm();
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const data = await financialsApi.getCategories();
                setCategories(data);
            } catch (error) {
                console.error('Failed to load categories:', error);
            }
        };
        loadCategories();
    }, []);

    const onSubmit = async (data: any) => {
        setLoading(true);
        try {
            await financialsApi.createTransaction({
                ...data,
                amount: parseFloat(data.amount),
                transaction_date: new Date().toISOString(),
            });
            onSuccess();
        } catch (error) {
            console.error(error);
            toast.error('فشل إضافة المعاملة');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-4">
            <h2 className="text-lg font-bold mb-4">إضافة معاملة جديدة</h2>

            <div className="space-y-2">
                <label className="text-sm font-medium">المبلغ</label>
                <Input
                    type="number"
                    step="0.01"
                    {...register('amount', { required: 'المبلغ مطلوب' })}
                    placeholder="0.00"
                />
                {errors.amount && <p className="text-red-500 text-xs">{errors.amount.message as string}</p>}
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">التصنيف</label>
                <Select onValueChange={(val) => setValue('category_id', val)}>
                    <SelectTrigger>
                        <SelectValue placeholder="اختر التصنيف" />
                    </SelectTrigger>
                    <SelectContent>
                        {categories.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                                {c.name} ({c.type === 'income' ? 'إيراد' : 'مصروف'})
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">الوصف</label>
                <Input {...register('description')} placeholder="وصف المعاملة" />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">طريقة الدفع</label>
                <Select onValueChange={(val) => setValue('payment_method', val)} defaultValue="cash">
                    <SelectTrigger>
                        <SelectValue placeholder="اختر طريقة الدفع" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="cash">نقد</SelectItem>
                        <SelectItem value="transfer">تحويل بنكي</SelectItem>
                        <SelectItem value="check">شيك</SelectItem>
                        <SelectItem value="card">بطاقة</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'جاري الحفظ...' : 'حفظ المعاملة'}
            </Button>
        </form>
    );
}
