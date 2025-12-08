'use client';

import AnalyticsDashboard from './AnalyticsDashboard';
import { useAuthStore } from '@/store/auth-store';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, user, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isLoading && !isAuthenticated()) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#0066CC]" />
      </div>
    );
  }

  if (!isAuthenticated()) return null;

  return (
    <div className="container mx-auto py-6">
      <div className="mb-8 px-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
          مرحباً، {user?.name} 👋
        </h2>
        <p className="text-gray-600 mt-1">إليك نظرة شاملة على أداء مكتبك العقاري</p>
      </div>

      <AnalyticsDashboard />
    </div>
  );
}
