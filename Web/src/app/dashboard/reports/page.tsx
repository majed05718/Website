'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, FileText, TrendingUp, Download, Home } from 'lucide-react';

export default function ReportsPage() {
    const [loading, setLoading] = useState(false);

    const generateReport = async (type: string) => {
        setLoading(true);
        try {
            let data: any[] = [];
            let filename = 'report.csv';

            if (type === 'العقارات المتاحة') {
                const { propertiesApi } = await import('@/lib/api/properties');
                const res = await propertiesApi.getProperties({ status: 'available' }, 1, 100);
                data = res.data.map((p: any) => ({
                    'العنوان': p.title,
                    'السعر': p.price,
                    'المساحة': p.area_sqm,
                    'المدينة': p.location_city,
                    'النوع': p.property_type,
                }));
                filename = 'available_properties.csv';
            } else if (type === 'إحصائيات العقارات') {
                const { propertiesApi } = await import('@/lib/api/properties');
                const res = await propertiesApi.getProperties({}, 1, 100);
                data = res.data.map((p: any) => ({
                    'العنوان': p.title,
                    'السعر': p.price,
                    'المساحة': p.area_sqm,
                    'المدينة': p.location_city,
                    'الحالة': p.status,
                    'النوع': p.property_type,
                }));
                filename = 'properties_statistics.csv';
            } else if (type === 'قائمة العملاء') {
                const { getCustomers } = await import('@/lib/api/customers');
                const res = await getCustomers({}, 1, 100);
                data = res.data.map((c: any) => ({
                    'الاسم': c.full_name,
                    'الجوال': c.phone_number,
                    'البريد': c.email,
                    'الحالة': c.status
                }));
                filename = 'customers_report.csv';
            } else {
                alert('عذراً، هذا التقرير غير متاح حالياً');
                setLoading(false);
                return;
            }

            if (data.length === 0) {
                alert('لا توجد بيانات لتصديرها');
                setLoading(false);
                return;
            }

            // Convert to CSV
            const headers = Object.keys(data[0]);
            const csvContent = [
                headers.join(','),
                ...data.map(row => headers.map(fieldName => JSON.stringify(row[fieldName] || '')).join(','))
            ].join('\n');

            // Download
            const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

        } catch (error) {
            console.error('Report generation failed:', error);
            alert('فشل إنشاء التقرير');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto p-6 space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">التقارير</h1>
                <p className="text-muted-foreground mt-2">
                    إنشاء وتنزيل تقارير تفصيلية عن العقارات والعملاء
                </p>
            </div>

            <Tabs defaultValue="properties" className="space-y-6">
                <TabsList className="grid w-full md:w-auto grid-cols-3">
                    <TabsTrigger value="properties">تقارير العقارات</TabsTrigger>
                    <TabsTrigger value="customers">تقارير العملاء</TabsTrigger>
                    <TabsTrigger value="financial">تقارير مالية</TabsTrigger>
                </TabsList>

                <TabsContent value="properties" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => generateReport('العقارات المتاحة')}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Home className="h-5 w-5" />
                                    تقرير العقارات المتاحة
                                </CardTitle>
                                <CardDescription>
                                    جميع العقارات المتاحة للإيجار أو البيع
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button variant="secondary" className="w-full">
                                    <Download className="mr-2 h-4 w-4" />
                                    تنزيل التقرير
                                </Button>
                            </CardContent>
                        </Card>

                        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => generateReport('إحصائيات العقارات')}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="h-5 w-5" />
                                    إحصائيات العقارات
                                </CardTitle>
                                <CardDescription>
                                    تحليل شامل لأداء العقارات
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button variant="secondary" className="w-full">
                                    <Download className="mr-2 h-4 w-4" />
                                    تنزيل التقرير
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="customers" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => generateReport('قائمة العملاء')}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="h-5 w-5" />
                                    تقرير العملاء
                                </CardTitle>
                                <CardDescription>
                                    قائمة شاملة بجميع العملاء
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button variant="secondary" className="w-full">
                                    <Download className="mr-2 h-4 w-4" />
                                    تنزيل التقرير
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="financial" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => generateReport('التقرير المالي')}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <TrendingUp className="h-5 w-5" />
                                    التقرير المالي الشهري
                                </CardTitle>
                                <CardDescription>
                                    ملخص الإيرادات والمصروفات
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button variant="secondary" className="w-full">
                                    <Download className="mr-2 h-4 w-4" />
                                    تنزيل التقرير
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
