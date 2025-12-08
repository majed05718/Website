
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CardLoadingSkeleton as Skeleton } from '@/components/ui/loading-skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Wallet, AlertTriangle } from 'lucide-react';

export default function TenantDashboard() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [tenantName, setTenantName] = useState('');

    useEffect(() => {
        setTenantName(localStorage.getItem('tenant_name') || 'عزيزي المستأجر');
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const token = localStorage.getItem('tenant_token');
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

            const res = await fetch(`${apiUrl}/portal/tenant/dashboard`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                const json = await res.json();
                setData(json);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-20 w-full rounded-xl" />
                <Skeleton className="h-40 w-full rounded-xl" />
                <Skeleton className="h-40 w-full rounded-xl" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="bg-gradient-to-r from-primary/10 to-transparent p-4 rounded-xl">
                <h2 className="text-xl font-bold text-gray-800">مرحباً، {tenantName} 👋</h2>
                <p className="text-gray-600 text-sm mt-1">{data?.welcome || 'أهلاً بك في بوابتك العقارية'}</p>
            </div>

            {/* Next Payment Card */}
            <Card className="border-l-4 border-l-orange-500 shadow-sm">
                <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Wallet className="text-orange-500" size={20} />
                        الدفعة القادمة
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex justify-between items-end">
                        <div>
                            <p className="text-3xl font-bold text-gray-900">
                                {Number(data?.next_payment?.amount || 0).toLocaleString()}
                                <span className="text-sm font-normal text-gray-500 mr-1">ر.س</span>
                            </p>
                            <p className="text-sm text-gray-500 mt-1">تستحق في: {data?.next_payment?.due_date}</p>
                        </div>
                        <Link href="/portal/payments">
                            <Button size="sm" variant="outline">التفاصيل <ArrowLeft size={16} className="mr-1" /></Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>

            {/* Contracts Summary */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-lg">ملخص العقود</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-600">العقود النشطة</span>
                        <span className="font-bold text-green-600">{data?.active_contracts?.length || 0}</span>
                    </div>
                    <Link href="/portal/contracts" className="block">
                        <Button className="w-full">عرض كل العقود</Button>
                    </Link>
                </CardContent>
            </Card>

            {/* Quick Maintenance */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-lg">هل تواجه مشكلة؟</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-gray-500 mb-4">يمكنك رفع طلب صيانة مباشرة وسيتم تعيين فني لك.</p>
                    <Link href="/portal/maintenance" className="block">
                        <Button variant="secondary" className="w-full text-gray-800">
                            <AlertTriangle size={16} className="ml-2" />
                            رفع طلب صيانة جديد
                        </Button>
                    </Link>
                </CardContent>
            </Card>
        </div>
    );
}
