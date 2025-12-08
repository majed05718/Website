'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

const features = [
    { icon: '🏢', title: 'إدارة العقارات', desc: 'نظام شامل لإدارة جميع عقاراتك' },
    { icon: '📊', title: 'تحليلات ذكية', desc: 'رؤى فورية لأداء مكتبك' },
    { icon: '🌐', title: 'بوابة عامة', desc: 'موقع احترافي لكل مكتب' },
    { icon: '💬', title: 'إشعارات واتساب', desc: 'تذكيرات تلقائية للدفعات' },
    { icon: '🔒', title: 'أمان عالي', desc: 'حماية كاملة للبيانات' },
    { icon: '📱', title: 'متوافق مع الجوال', desc: 'استخدام سلس على جميع الأجهزة' },
];

export default function RegisterPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        office_name: '',
        manager_name: '',
        manager_phone: '',
        manager_email: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await axios.post('/api/onboarding/office', formData);
            // Redirect to success page
            router.push('/register/success');
        } catch (error: any) {
            alert(error.response?.data?.message || 'حدث خطأ. حاول مرة أخرى.');
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50" dir="rtl">
            {/* Hero Section */}
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 opacity-10"></div>
                <div className="max-w-7xl mx-auto px-4 py-20 relative">
                    <div className="text-center mb-12">
                        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
                            نظام <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">ملكيّة</span> للإدارة العقارية
                        </h1>
                        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
                            وفّر 20 ساعة أسبوعياً وزِد إيراداتك 35% مع نظام إدارة عقاري متكامل للمكاتب السعودية
                        </p>
                        <div className="flex justify-center gap-4">
                            <a href="#register" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-xl transition-all transform hover:scale-105">
                                ابدأ الآن مجاناً 🚀
                            </a>
                            <a href="#features" className="bg-white text-gray-700 px-8 py-4 rounded-full font-bold text-lg border-2 border-gray-200 hover:border-blue-600 transition-all">
                                اكتشف المزايا
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="max-w-7xl mx-auto px-4 py-16">
                <h2 className="text-4xl font-bold text-center mb-12 text-gray-900">لماذا ملكيّة؟</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, idx) => (
                        <div key={idx} className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-shadow border border-gray-100">
                            <div className="text-5xl mb-4">{feature.icon}</div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                            <p className="text-gray-600">{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Pricing Section */}
            <section className="max-w-7xl mx-auto px-4 py-16">
                <h2 className="text-4xl font-bold text-center mb-12 text-gray-900">الباقات والأسعار</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        { name: 'Starter', price: '200', users: '3', properties: '50', color: 'blue' },
                        { name: 'Professional', price: '500', users: '10', properties: '200', color: 'purple', popular: true },
                        { name: 'Enterprise', price: '1,500', users: 'غير محدود', properties: 'غير محدود', color: 'pink' },
                    ].map((plan, idx) => (
                        <div key={idx} className={`bg-white rounded-2xl p-8 shadow-lg ${plan.popular ? 'ring-4 ring-purple-500 scale-105' : ''} relative`}>
                            {plan.popular && (
                                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-full text-sm font-bold">
                                    الأكثر شعبية
                                </div>
                            )}
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                            <div className="mb-6">
                                <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                                <span className="text-gray-600"> ريال/شهرياً</span>
                            </div>
                            <ul className="space-y-3 mb-8">
                                <li className="flex items-center gap-2 text-gray-700">
                                    <span className="text-green-500">✓</span> حتى {plan.users} مستخدمين
                                </li>
                                <li className="flex items-center gap-2 text-gray-700">
                                    <span className="text-green-500">✓</span> حتى {plan.properties} عقار
                                </li>
                                <li className="flex items-center gap-2 text-gray-700">
                                    <span className="text-green-500">✓</span> بوابة عامة
                                </li>
                                <li className="flex items-center gap-2 text-gray-700">
                                    <span className="text-green-500">✓</span> دعم فني
                                </li>
                            </ul>
                            <a href="#register" className={`block text-center bg-gradient-to-r from-${plan.color}-600 to-${plan.color}-700 text-white px-6 py-3 rounded-full font-bold hover:shadow-lg transition-all`}>
                                اختر هذه الباقة
                            </a>
                        </div>
                    ))}
                </div>
            </section>

            {/* Registration Form */}
            <section id="register" className="max-w-2xl mx-auto px-4 py-16">
                <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12">
                    <h2 className="text-3xl font-bold text-center mb-8 text-gray-900">سجل مكتبك الآن</h2>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-gray-700 font-bold mb-2">اسم المكتب *</label>
                            <input
                                type="text"
                                name="office_name"
                                value={formData.office_name}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-600 focus:outline-none transition-colors"
                                placeholder="مثال: مكتب الراشد العقاري"
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 font-bold mb-2">اسم مدير المكتب *</label>
                            <input
                                type="text"
                                name="manager_name"
                                value={formData.manager_name}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-600 focus:outline-none transition-colors"
                                placeholder="الاسم الكامل"
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 font-bold mb-2">رقم الجوال / واتساب *</label>
                            <input
                                type="tel"
                                name="manager_phone"
                                value={formData.manager_phone}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-600 focus:outline-none transition-colors text-left"
                                placeholder="+966 5XXXXXXXX"
                                dir="ltr"
                            />
                            <p className="text-sm text-gray-500 mt-1">سنستخدم هذا الرقم للتواصل معك عبر الواتساب</p>
                        </div>

                        <div>
                            <label className="block text-gray-700 font-bold mb-2">البريد الإلكتروني (اختياري)</label>
                            <input
                                type="email"
                                name="manager_email"
                                value={formData.manager_email}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-600 focus:outline-none transition-colors text-left"
                                placeholder="email@example.com"
                                dir="ltr"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'جاري الإرسال...' : 'إرسال الطلب 🚀'}
                        </button>
                    </form>

                    <p className="text-center text-gray-500 mt-6 text-sm">
                        سيتم مراجعة طلبك خلال 24-48 ساعة وسنتواصل معك عبر الواتساب
                    </p>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-12">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <p className="text-gray-400">© 2025 ملكيّة. جميع الحقوق محفوظة.</p>
                </div>
            </footer>
        </div>
    );
}
