'use client';

import { useState, useEffect } from 'react';
import { Responsive, WidthProvider } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { DashboardWidget } from '@/components/dashboard/DashboardWidget';
import { analyticsApi, DashboardData } from '@/lib/api/analytics';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import {
    DollarSign, Users, Building2, TrendingUp, AlertCircle,
    Activity, Wallet, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const ResponsiveGridLayout = WidthProvider(Responsive);

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function AnalyticsDashboard() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [layouts, setLayouts] = useState({
        lg: [
            { i: 'stats1', x: 0, y: 0, w: 3, h: 2 },
            { i: 'stats2', x: 3, y: 0, w: 3, h: 2 },
            { i: 'stats3', x: 6, y: 0, w: 3, h: 2 },
            { i: 'stats4', x: 9, y: 0, w: 3, h: 2 },
            { i: 'revenue', x: 0, y: 2, w: 8, h: 6 },
            { i: 'occupancy', x: 8, y: 2, w: 4, h: 6 },
            { i: 'maintenance', x: 0, y: 8, w: 6, h: 6 },
            { i: 'recent', x: 6, y: 8, w: 6, h: 6 },
        ],
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const dashboardData = await analyticsApi.getDashboard();
                setData(dashboardData);
            } catch (error) {
                console.error(error);
                toast.error('فشل تحميل بيانات اللوحة');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const onLayoutChange = (layout: any, layouts: any) => {
        setLayouts(layouts);
        // TODO: Save layout to local storage or API
    };

    if (loading) {
        return <div className="p-8 text-center">جاري تحميل اللوحة...</div>;
    }

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR' }).format(val);

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">لوحة المعلومات والتحليلات</h1>
                <Button variant="outline" onClick={() => window.location.reload()}>
                    تحديث البيانات
                </Button>
            </div>

            <ResponsiveGridLayout
                className="layout"
                layouts={layouts}
                breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
                cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
                rowHeight={60}
                onLayoutChange={onLayoutChange}
                isDraggable
                isResizable
                draggableHandle=".drag-handle"
            >
                {/* Stats Cards */}
                <div key="stats1">
                    <DashboardWidget title="الإيرادات الشهرية" icon={<DollarSign className="w-4 h-4" />} className="drag-handle cursor-move">
                        <div className="text-2xl font-bold mt-2">{formatCurrency(data?.monthlyRevenue || 0)}</div>
                        <p className="text-xs text-green-500 flex items-center mt-1">
                            <ArrowUpRight className="w-3 h-3 mr-1" /> +12% عن الشهر الماضي
                        </p>
                    </DashboardWidget>
                </div>
                <div key="stats2">
                    <DashboardWidget title="العقود النشطة" icon={<Activity className="w-4 h-4" />} className="drag-handle cursor-move">
                        <div className="text-2xl font-bold mt-2">{data?.activeContracts || 0}</div>
                        <p className="text-xs text-muted-foreground mt-1">عقد ساري المفعول</p>
                    </DashboardWidget>
                </div>
                <div key="stats3">
                    <DashboardWidget title="المدفوعات المعلقة" icon={<AlertCircle className="w-4 h-4" />} className="drag-handle cursor-move">
                        <div className="text-2xl font-bold mt-2">{data?.pendingPayments || 0}</div>
                        <p className="text-xs text-yellow-600 mt-1">تتطلب متابعة</p>
                    </DashboardWidget>
                </div>
                <div key="stats4">
                    <DashboardWidget title="الرصيد المستحق" icon={<Wallet className="w-4 h-4" />} className="drag-handle cursor-move">
                        <div className="text-2xl font-bold mt-2">{formatCurrency(data?.outstandingBalance || 0)}</div>
                        <p className="text-xs text-red-500 mt-1">مبالغ متأخرة السداد</p>
                    </DashboardWidget>
                </div>

                {/* Charts */}
                <div key="revenue">
                    <DashboardWidget title="تحليل الإيرادات" icon={<TrendingUp className="w-4 h-4" />} className="drag-handle cursor-move">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={[
                                { name: 'يناير', revenue: 40000 },
                                { name: 'فبراير', revenue: 30000 },
                                { name: 'مارس', revenue: 20000 },
                                { name: 'أبريل', revenue: 27800 },
                                { name: 'مايو', revenue: 18900 },
                                { name: 'يونيو', revenue: 23900 },
                            ]}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="revenue" fill="#0066CC" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </DashboardWidget>
                </div>

                <div key="occupancy">
                    <DashboardWidget title="حالة العقارات" icon={<Building2 className="w-4 h-4" />} className="drag-handle cursor-move">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data?.propertiesByStatus || []}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="count"
                                >
                                    {(data?.propertiesByStatus || []).map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex justify-center gap-4 mt-4 text-xs">
                            {(data?.propertiesByStatus || []).map((entry, index) => (
                                <div key={entry.status} className="flex items-center gap-1">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                                    <span>{entry.status} ({entry.count})</span>
                                </div>
                            ))}
                        </div>
                    </DashboardWidget>
                </div>

                <div key="maintenance">
                    <DashboardWidget title="طلبات الصيانة" className="drag-handle cursor-move">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart layout="vertical" data={data?.maintenanceByStatus || []}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" />
                                <YAxis dataKey="status" type="category" width={80} />
                                <Tooltip />
                                <Bar dataKey="count" fill="#82ca9d" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </DashboardWidget>
                </div>

                <div key="recent">
                    <DashboardWidget title="آخر النشاطات" className="drag-handle cursor-move">
                        <div className="space-y-4 overflow-y-auto max-h-[300px] pr-2">
                            {data?.recentMaintenance?.map((item: any, i) => (
                                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div>
                                        <p className="font-medium text-sm">{item.description || 'طلب صيانة'}</p>
                                        <p className="text-xs text-muted-foreground">{new Date(item.created_at).toLocaleDateString('ar-SA')}</p>
                                    </div>
                                    <span className={`text-xs px-2 py-1 rounded-full ${item.status === 'completed' ? 'bg-green-100 text-green-800' :
                                            item.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100'
                                        }`}>
                                        {item.status}
                                    </span>
                                </div>
                            ))}
                            {(!data?.recentMaintenance || data.recentMaintenance.length === 0) && (
                                <p className="text-center text-muted-foreground py-4">لا توجد نشاطات حديثة</p>
                            )}
                        </div>
                    </DashboardWidget>
                </div>
            </ResponsiveGridLayout>
        </div>
    );
}
