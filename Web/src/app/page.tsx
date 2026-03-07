'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

interface Office {
  id: string;
  office_code: string;
  office_name: string;
}

interface Property {
  id: string;
  title: string;
  property_type: string;
  listing_type: string;
  price?: number;
  currency?: string;
  location_city?: string;
  bedrooms?: number;
  bathrooms?: number;
  area_sqm?: number;
  slug: string;
  office_id: string;
}

export default function HomePage() {
  const [offices, setOffices] = useState<Office[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        // For now, we'll show a static page
        // In production, add backend endpoints for featured offices/properties
        setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="max-w-7xl mx-auto px-4 py-24 relative">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              ابحث عن عقارك المثالي
            </h1>
            <p className="text-xl md:text-2xl mb-12 text-blue-100">
              آلاف العقارات من مكاتب عقارية موثوقة في المملكة
            </p>

            {/* Search Box */}
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <select className="px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-600 focus:outline-none text-gray-700">
                  <option>نوع العقار</option>
                  <option>شقة</option>
                  <option>فيلا</option>
                  <option>أرض</option>
                  <option>تجاري</option>
                </select>
                <select className="px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-600 focus:outline-none text-gray-700">
                  <option>المدينة</option>
                  <option>الرياض</option>
                  <option>جدة</option>
                  <option>الدمام</option>
                  <option>مكة</option>
                </select>
                <select className="px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-600 focus:outline-none text-gray-700">
                  <option>النوع</option>
                  <option>للبيع</option>
                  <option>للإيجار</option>
                </select>
                <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl font-bold hover:shadow-xl transition-all">
                  ابحث
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-4 py-12 -mt-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: 'عقار متاح', value: '1,000+', icon: '🏢', color: 'blue' },
            { label: 'مكتب عقاري', value: '50+', icon: '🏪', color: 'purple' },
            { label: 'عميل سعيد', value: '5,000+', icon: '😊', color: 'green' },
            { label: 'مدينة', value: '20+', icon: '📍', color: 'pink' },
          ].map((stat, idx) => (
            <div key={idx} className={`bg-gradient-to-br from-${stat.color}-500 to-${stat.color}-600 rounded-2xl p-6 text-white shadow-xl`}>
              <div className="text-4xl mb-2">{stat.icon}</div>
              <div className="text-3xl font-bold mb-1">{stat.value}</div>
              <div className={`text-${stat.color}-100`}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Offices */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">المكاتب العقارية المميزة</h2>
          <a href="/offices" className="text-blue-600 hover:text-blue-700 font-medium">
            عرض الكل ←
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-shadow p-6 border border-gray-100">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl mb-4 flex items-center justify-center text-white text-3xl font-bold">
                {i}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">مكتب عقاري {i}</h3>
              <p className="text-gray-600 mb-4">متخصص في العقارات السكنية والتجارية</p>
              <div className="flex gap-4 text-sm text-gray-600 mb-4">
                <span>📍 الرياض</span>
                <span>🏢 50+ عقار</span>
              </div>
              <a href={`/office/office-${i}`} className="block text-center bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors">
                عرض العقارات
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Properties */}
      <section className="max-w-7xl mx-auto px-4 py-16 bg-gray-100 rounded-3xl">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">العقارات المميزة</h2>
          <a href="/properties" className="text-blue-600 hover:text-blue-700 font-medium">
            عرض الكل ←
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow">
              <div className="h-48 bg-gradient-to-br from-gray-200 to-gray-400 flex items-center justify-center text-gray-500 text-4xl">
                🏠
              </div>
              <div className="p-6">
                <h3 className="font-bold text-xl text-gray-900 mb-2">عقار {i}</h3>
                <p className="text-gray-600 mb-3 line-clamp-2">وصف مختصر للعقار يوضح أهم المميزات والموقع</p>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-2xl font-bold text-gray-900">500,000 <span className="text-sm text-gray-500">ريال</span></span>
                  <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm font-bold">للبيع</span>
                </div>
                <div className="flex gap-4 text-sm text-gray-600">
                  <span>🛏️ 3</span>
                  <span>🚿 2</span>
                  <span>📐 200م²</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-center text-white">
          <h2 className="text-4xl font-bold mb-4">هل لديك مكتب عقاري؟</h2>
          <p className="text-xl mb-8 text-blue-100">انضم إلى منصتنا واعرض عقاراتك لآلاف العملاء</p>
          <a href="/register" className="inline-block bg-white text-blue-600 px-12 py-4 rounded-full font-bold text-lg hover:shadow-2xl transition-all transform hover:scale-105">
            سجل مكتبك الآن 🚀
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-xl font-bold mb-4">ملكيّة</h3>
              <p className="text-gray-400">منصة عقارية شاملة تربط بين المكاتب العقارية والعملاء</p>
            </div>
            <div>
              <h4 className="font-bold mb-4">روابط سريعة</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="/" className="hover:text-white">الرئيسية</a></li>
                <li><a href="/offices" className="hover:text-white">المكاتب</a></li>
                <li><a href="/properties" className="hover:text-white">العقارات</a></li>
                <li><a href="/register" className="hover:text-white">تسجيل مكتب</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">للمكاتب</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="/register" className="hover:text-white">التسجيل</a></li>
                <li><a href="/login" className="hover:text-white">تسجيل الدخول</a></li>
                <li><a href="#" className="hover:text-white">الأسعار</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">تواصل معنا</h4>
              <ul className="space-y-2 text-gray-400">
                <li>📧 info@malkeyyah.com</li>
                <li>📱 +966 50 000 0000</li>
                <li>📍 الرياض، المملكة العربية السعودية</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>© 2025 ملكيّة. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
