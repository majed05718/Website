'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

interface RegistrationRequest {
    id: string;
    office_name: string;
    office_code: string;
    manager_name: string;
    manager_phone: string;
    manager_email: string;
    whatsapp_phone_number?: string;
    subscription_plan: string;
    created_at: string;
    onboarding_completed: boolean;
}

export default function RegistrationRequestsPage() {
    const router = useRouter();
    const [requests, setRequests] = useState<RegistrationRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('pending');

    useEffect(() => {
        loadRequests();
    }, [filter]);

    async function loadRequests() {
        try {
            setLoading(true);
            const { data } = await axios.get('/api/onboarding/requests', {
                params: { status: filter === 'pending' ? 'pending' : filter === 'completed' ? 'completed' : undefined }
            });
            setRequests(data);
        } catch (error: any) {
            console.error(error);
            if (error.response?.status === 403) {
                alert('غير مصرح لك بالوصول لهذه الصفحة');
                router.push('/dashboard');
            }
        } finally {
            setLoading(false);
        }
    }

    async function handleApprove(id: string) {
        if (!confirm('هل تريد الموافقة على هذا الطلب؟')) return;
        try {
            await axios.post(`/api/onboarding/approve/${id}`);
            alert('تمت الموافقة بنجاح');
            loadRequests();
        } catch (error: any) {
            alert(error.response?.data?.message || 'حدث خطأ');
        }
    }

    async function handleReject(id: string) {
        const reason = prompt('سبب الرفض:');
        if (!reason) return;
        try {
            await axios.post(`/api/onboarding/reject/${id}`, { reason });
            alert('تم رفض الطلب');
            loadRequests();
        } catch (error: any) {
            alert(error.response?.data?.message || 'حدث خطأ');
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">طلبات تسجيل المكاتب</h1>
                    <p className="text-gray-600">إدارة طلبات الانضمام للمنصة</p>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
                    <div className="flex gap-4">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-6 py-2 rounded-lg font-bold transition-colors ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            الكل ({requests.length})
                        </button>
                        <button
                            onClick={() => setFilter('pending')}
                            className={`px-6 py-2 rounded-lg font-bold transition-colors ${filter === 'pending' ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            قيد المراجعة
                        </button>
                        <button
                            onClick={() => setFilter('completed')}
                            className={`px-6 py-2 rounded-lg font-bold transition-colors ${filter === 'completed' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            تم الموافقة
                        </button>
                    </div>
                </div>

                {/* Requests List */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    </div>
                ) : requests.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                        <p className="text-gray-500 text-lg">لا توجد طلبات</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {requests.map((request) => (
                            <div key={request.id} className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                    {/* Office Info */}
                                    <div className="md:col-span-2">
                                        <div className="flex items-start gap-3">
                                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                                                {request.office_name.charAt(0)}
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="text-xl font-bold text-gray-900 mb-1">{request.office_name}</h3>
                                                <p className="text-sm text-gray-600 mb-2">الكود: {request.office_code}</p>
                                                <div className="flex gap-2">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${request.onboarding_completed
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-orange-100 text-orange-700'
                                                        }`}>
                                                        {request.onboarding_completed ? '✓ تم التفعيل' : '⏳ قيد المراجعة'}
                                                    </span>
                                                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                                                        {request.subscription_plan}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Manager Info */}
                                    <div>
                                        <h4 className="font-bold text-gray-700 mb-2">معلومات المسؤول</h4>
                                        <div className="space-y-1 text-sm text-gray-600">
                                            <p>👤 {request.manager_name}</p>
                                            <p>📱 {request.manager_phone}</p>
                                            <p>📧 {request.manager_email}</p>
                                            {request.whatsapp_phone_number && (
                                                <p>💬 {request.whatsapp_phone_number}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-col gap-2">
                                        <div className="text-sm text-gray-500 mb-2">
                                            📅 {new Date(request.created_at).toLocaleDateString('ar-SA')}
                                        </div>
                                        {!request.onboarding_completed && (
                                            <>
                                                <button
                                                    onClick={() => handleApprove(request.id)}
                                                    className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700 transition-colors"
                                                >
                                                    ✓ موافقة
                                                </button>
                                                <button
                                                    onClick={() => handleReject(request.id)}
                                                    className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-red-700 transition-colors"
                                                >
                                                    ✗ رفض
                                                </button>
                                            </>
                                        )}
                                        <a
                                            href={`/office/${request.office_code}`}
                                            target="_blank"
                                            className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg font-bold hover:bg-blue-200 transition-colors text-center"
                                        >
                                            🔗 البوابة العامة
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
