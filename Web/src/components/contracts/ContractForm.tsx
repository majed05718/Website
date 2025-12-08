'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { format } from 'date-fns';
import { Save, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

// Schema
const contractSchema = z.object({
    templateId: z.string().min(1, 'يجب اختيار نموذج العقد'),
    propertyId: z.string().min(1, 'يجب اختيار العقار'),
    unitId: z.string().optional(),
    tenantId: z.string().min(1, 'يجب اختيار المستأجر'),
    startDate: z.string().min(1, 'تاريخ البداية مطلوب'),
    endDate: z.string().min(1, 'تاريخ النهاية مطلوب'),
    amount: z.string().min(1, 'قيمة العقد مطلوبة'),
    paymentFrequency: z.enum(['monthly', 'quarterly', 'biannual', 'annual']),
    notes: z.string().optional(),
});

type ContractFormData = z.infer<typeof contractSchema>;

export function ContractForm() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Dummy data for now - in production these should be fetched
    const templates = [
        { id: '1', name: 'عقد سكني موحد' },
        { id: '2', name: 'عقد تجاري' }
    ];

    const form = useForm<ContractFormData>({
        resolver: zodResolver(contractSchema),
        defaultValues: {
            paymentFrequency: 'annual',
        },
    });

    const onSubmit = async (data: ContractFormData) => {
        setIsSubmitting(true);
        try {
            // API call would go here
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/contracts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...data,
                    amount: parseFloat(data.amount),
                    // Ensure dates are ISO
                    start_date: new Date(data.startDate).toISOString(),
                    end_date: new Date(data.endDate).toISOString(),
                })
            });

            if (!response.ok) throw new Error('Failed to create contract');

            toast.success('تم إنشاء العقد بنجاح');
            router.push('/dashboard/contracts');
        } catch (error) {
            console.error('Error creating contract:', error);
            toast.error('حدث خطأ في إنشاء العقد');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.back()}
                    >
                        <ArrowRight className="h-4 w-4" />
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">إنشاء عقد جديد</h1>
                        <p className="text-gray-600 mt-1">أدخل بيانات العقد الجديد</p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                    {/* Template Selection */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">نموذج العقد</label>
                            <Select onValueChange={(val) => form.setValue('templateId', val)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="اختر النموذج" />
                                </SelectTrigger>
                                <SelectContent>
                                    {templates.map(t => (
                                        <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {form.formState.errors.templateId && (
                                <p className="text-sm text-red-500">{form.formState.errors.templateId.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">قيمة العقد (ريال)</label>
                            <Input
                                type="number"
                                placeholder="0.00"
                                {...form.register('amount')}
                            />
                            {form.formState.errors.amount && (
                                <p className="text-sm text-red-500">{form.formState.errors.amount.message}</p>
                            )}
                        </div>
                    </div>

                    {/* IDs (Property/Tenant) - usually simplified or autocomplete */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">رقم/معرف العقار</label>
                            <Input {...form.register('propertyId')} placeholder="ID العقار" />
                            {form.formState.errors.propertyId && (
                                <p className="text-sm text-red-500">{form.formState.errors.propertyId.message}</p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">رقم/معرف المستأجر</label>
                            <Input {...form.register('tenantId')} placeholder="ID المستأجر" />
                            {form.formState.errors.tenantId && (
                                <p className="text-sm text-red-500">{form.formState.errors.tenantId.message}</p>
                            )}
                        </div>
                    </div>

                    {/* Dates - Using Native Inputs */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 flex flex-col">
                            <label className="text-sm font-medium">تاريخ البداية</label>
                            <Input
                                type="date"
                                {...form.register('startDate')}
                            />
                            {form.formState.errors.startDate && (
                                <p className="text-sm text-red-500">{form.formState.errors.startDate.message}</p>
                            )}
                        </div>

                        <div className="space-y-2 flex flex-col">
                            <label className="text-sm font-medium">تاريخ النهاية</label>
                            <Input
                                type="date"
                                {...form.register('endDate')}
                            />
                            {form.formState.errors.endDate && (
                                <p className="text-sm text-red-500">{form.formState.errors.endDate.message}</p>
                            )}
                        </div>
                    </div>

                    <Button type="submit" disabled={isSubmitting} className="w-full">
                        {isSubmitting ? 'جاري الحفظ...' : 'حفظ العقد'}
                        <Save className="mr-2 h-4 w-4" />
                    </Button>
                </form>
            </div>
        </div>
    );
}
