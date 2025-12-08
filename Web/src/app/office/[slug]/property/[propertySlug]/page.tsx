'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { publicApi, Office, Property } from '@/lib/api/public';
import { MapPin, Bed, Bath, Maximize, ArrowRight, Phone, Share2 } from 'lucide-react';

export default function PropertyDetailsPage() {
    const params = useParams();
    const officeSlug = params.slug as string;
    const propertySlug = params.propertySlug as string;

    const [office, setOffice] = useState<Office | null>(null);
    const [property, setProperty] = useState<Property | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeImage, setActiveImage] = useState<string | null>(null);

    useEffect(() => {
        async function loadData() {
            try {
                setLoading(true);
                const [officeData, propertyData] = await Promise.all([
                    publicApi.getOffice(officeSlug),
                    publicApi.getProperty(officeSlug, propertySlug),
                ]);
                setOffice(officeData);
                setProperty(propertyData);
                if (propertyData.images && propertyData.images.length > 0) {
                    setActiveImage(propertyData.images[0].image_url);
                }
            } catch (err: any) {
                setError(err.response?.data?.message || 'فشل تحميل البيانات');
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [officeSlug, propertySlug]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error || !office || !property) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-red-600 mb-2">خطأ</h2>
                    <p className="text-gray-600">{error || 'العقار غير موجود'}</p>
                    <a href={`/office/${officeSlug}`} className="text-blue-600 hover:underline mt-4 block">
                        العودة للصفحة الرئيسية
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50" dir="rtl">
            {/* Header */}
            <header className="bg-white shadow-sm border-b sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <a href={`/office/${officeSlug}`} className="text-gray-500 hover:text-gray-700">
                            <ArrowRight className="w-6 h-6" />
                        </a>
                        <h1 className="text-xl font-bold text-gray-900 truncate max-w-md">{property.title}</h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-bold ${property.listing_type === 'sale' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                            }`}>
                            {property.listing_type === 'sale' ? 'للبيع' : 'للإيجار'}
                        </span>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Right Column: Images & Details */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Image Gallery */}
                        <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
                            <div className="aspect-video bg-gray-200 relative">
                                {activeImage ? (
                                    <img src={activeImage} alt={property.title} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-400">لا توجد صور</div>
                                )}
                            </div>
                            {property.images && property.images.length > 1 && (
                                <div className="p-4 flex gap-2 overflow-x-auto">
                                    {property.images.map((img) => (
                                        <button
                                            key={img.id}
                                            onClick={() => setActiveImage(img.image_url)}
                                            className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${activeImage === img.image_url ? 'border-blue-600' : 'border-transparent'
                                                }`}
                                        >
                                            <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Description */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm">
                            <h2 className="text-2xl font-bold mb-4">التفاصيل</h2>
                            <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                                {property.description || 'لا يوجد وصف متاح'}
                            </p>
                        </div>

                        {/* Features Grid */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm">
                            <h2 className="text-2xl font-bold mb-6">المميزات</h2>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                <div className="flex items-center gap-3 text-gray-700">
                                    <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                                        <Bed className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">غرف النوم</p>
                                        <p className="font-bold">{property.bedrooms || '-'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-gray-700">
                                    <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                                        <Bath className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">دورات المياه</p>
                                        <p className="font-bold">{property.bathrooms || '-'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-gray-700">
                                    <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                                        <Maximize className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">المساحة</p>
                                        <p className="font-bold">{property.area_sqm} م²</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-gray-700">
                                    <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                                        <MapPin className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">المدينة</p>
                                        <p className="font-bold">{property.location_city || '-'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Left Column: Price & Contact */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24">
                            <div className="mb-6">
                                <p className="text-gray-500 mb-1">السعر المطلوب</p>
                                <div className="text-3xl font-bold text-blue-600">
                                    {property.price?.toLocaleString('ar-SA')} <span className="text-lg text-gray-500">{property.currency || 'ريال'}</span>
                                </div>
                            </div>

                            <hr className="border-gray-100 my-6" />

                            <div className="space-y-4">
                                {office.whatsapp_phone_number && (
                                    <a
                                        href={`https://wa.me/${office.whatsapp_phone_number.replace(/[^0-9]/g, '')}?text=مرحباً، أستفسر عن العقار: ${property.title}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full flex items-center justify-center gap-2 bg-green-500 text-white py-3 rounded-xl font-bold hover:bg-green-600 transition-colors"
                                    >
                                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                                        </svg>
                                        تواصل عبر واتساب
                                    </a>
                                )}
                                <button
                                    onClick={() => {
                                        navigator.clipboard.writeText(window.location.href);
                                        alert('تم نسخ الرابط');
                                    }}
                                    className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                                >
                                    <Share2 className="w-5 h-5" />
                                    مشاركة الرابط
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
