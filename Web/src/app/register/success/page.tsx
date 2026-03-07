'use client';

export default function RegistrationSuccessPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center" dir="rtl">
            <div className="max-w-2xl mx-auto px-4 text-center">
                <div className="bg-white rounded-3xl shadow-2xl p-12">
                    {/* Success Icon */}
                    <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>

                    {/* Success Message */}
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        تم تسجيل طلبك بنجاح! 🎉
                    </h1>

                    <p className="text-xl text-gray-600 mb-8">
                        شكراً لاختيارك منصة ملكيّة
                    </p>

                    {/* Info Box */}
                    <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 mb-8">
                        <div className="flex items-center justify-center gap-2 mb-3">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <h3 className="text-lg font-bold text-blue-900">ماذا بعد؟</h3>
                        </div>
                        <p className="text-blue-800 leading-relaxed">
                            سيقوم فريقنا بمراجعة طلبك خلال <span className="font-bold">أقل من 3 أيام عمل</span>
                            <br />
                            وسنتواصل معك عبر الواتساب لإكمال الإجراءات
                        </p>
                    </div>

                    {/* Timeline */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 text-right">
                        <div className="bg-gray-50 rounded-xl p-4">
                            <div className="text-3xl mb-2">📝</div>
                            <h4 className="font-bold text-gray-900 mb-1">1. المراجعة</h4>
                            <p className="text-sm text-gray-600">فحص البيانات والمستندات</p>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4">
                            <div className="text-3xl mb-2">✅</div>
                            <h4 className="font-bold text-gray-900 mb-1">2. الموافقة</h4>
                            <p className="text-sm text-gray-600">التواصل معك للتأكيد</p>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4">
                            <div className="text-3xl mb-2">🚀</div>
                            <h4 className="font-bold text-gray-900 mb-1">3. التفعيل</h4>
                            <p className="text-sm text-gray-600">بدء استخدام النظام</p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-4 justify-center">
                        <a href="/" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-full font-bold hover:shadow-xl transition-all">
                            العودة للرئيسية
                        </a>
                        <a href="https://wa.me/966500000000" target="_blank" rel="noopener noreferrer" className="bg-green-600 text-white px-8 py-3 rounded-full font-bold hover:bg-green-700 transition-colors">
                            تواصل معنا
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
