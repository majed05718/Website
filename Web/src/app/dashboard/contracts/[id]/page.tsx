'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import {
    Building2,
    Calendar,
    CreditCard,
    User,
    FileText,
    Download,
    ArrowRight,
    Printer
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
// Using standard skeleton to avoid import issues
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from 'sonner';

interface ContractDetails {
    id: string;
    contract_number: string;
    status: string;
    start_date: string;
    end_date: string;
    amount: number;
    payment_frequency: string;
    tenant: {
        full_name: string;
        phone: string;
        id_number: string;
    };
    property: {
        name: string;
        type: string;
        address: string;
    };
    unit?: {
        unit_number: string;
        floor: string;
    };
}

export default function ContractDetailsPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [contract, setContract] = useState<ContractDetails | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchContract = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/contracts/${params.id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!res.ok) {
                    if (res.status === 404) throw new Error('العقد غير موجود');
                    throw new Error('فشل تحميل بيانات العقد');
                }

                const data = await res.json();
                setContract(data);
            } catch (error) {
                console.error('Error:', error);
                toast.error('حدث خطأ أثناء تحميل تفاصيل العقد');
                router.push('/dashboard/contracts');
            } finally {
                setIsLoading(false);
            }
        };

        fetchContract();
    }, [params.id, router]);

    if (isLoading) {
        return (
            <div className="space-y-6 p-6">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-10 w-32" />
                </div>
                <Card>
                    <CardContent className="p-6 space-y-4">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-4 w-3/4" />
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (!contract) return null;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm" onClick={() => router.back()}>
                        <ArrowRight className="h-4 w-4" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            عقد رقم: {contract.contract_number}
                        </h1>
                        <div className="flex gap-2 mt-2">
                            <Badge variant={contract.status === 'active' ? 'default' : 'secondary'}>
                                {contract.status === 'active' ? 'نشط' : contract.status}
                            </Badge>
                        </div>
                    </div>
                </div>

                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => window.print()}>
                        <Printer className="mr-2 h-4 w-4" />
                        طباعة
                    </Button>
                    <Button onClick={() => toast.info('جاري تنزيل ملف PDF...')}>
                        <Download className="mr-2 h-4 w-4" />
                        تحميل PDF
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Details */}
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-blue-600" />
                            تفاصيل العقد
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">تاريخ البداية</p>
                                <p className="font-medium flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-gray-400" />
                                    {format(new Date(contract.start_date), 'PPP', { locale: ar })}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">تاريخ النهاية</p>
                                <p className="font-medium flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-gray-400" />
                                    {format(new Date(contract.end_date), 'PPP', { locale: ar })}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">قيمة العقد</p>
                                <p className="font-medium flex items-center gap-2">
                                    <CreditCard className="h-4 w-4 text-gray-400" />
                                    {contract.amount.toLocaleString()} ر.س
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">دورية الدفع</p>
                                <p className="font-medium">{contract.payment_frequency}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    {/* Tenant Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <User className="h-5 w-5 text-blue-600" />
                                المستأجر
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div>
                                <p className="text-sm text-gray-500">الاسم</p>
                                <p className="font-medium">{contract.tenant?.full_name || 'غير متوفر'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">رقم الهاتف</p>
                                <p className="font-medium" dir="ltr">{contract.tenant?.phone || '-'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">رقم الهوية</p>
                                <p className="font-medium">{contract.tenant?.id_number || '-'}</p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Property Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Building2 className="h-5 w-5 text-blue-600" />
                                العقار
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div>
                                <p className="text-sm text-gray-500">اسم العقار</p>
                                <p className="font-medium">{contract.property?.name}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">النوع</p>
                                <p className="font-medium">{contract.property?.type}</p>
                            </div>
                            {contract.unit && (
                                <div>
                                    <p className="text-sm text-gray-500">الوحدة</p>
                                    <p className="font-medium">
                                        رقم {contract.unit.unit_number} - الدور {contract.unit.floor}
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
