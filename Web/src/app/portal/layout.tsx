
'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Home, FileText, CreditCard, PenTool, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function TenantPortalLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        // Skip check for login page
        if (pathname === '/portal/login') {
            setIsAuthenticated(true);
            return;
        }

        const token = localStorage.getItem('tenant_token');
        if (!token) {
            router.push('/portal/login');
        } else {
            setIsAuthenticated(true);
        }
    }, [router, pathname]);

    const handleLogout = () => {
        localStorage.removeItem('tenant_token');
        localStorage.removeItem('tenant_name');
        router.push('/portal/login');
    };

    if (!isAuthenticated && pathname !== '/portal/login') {
        return null; // Or loading spinner
    }

    if (pathname === '/portal/login') {
        return <>{children}</>;
    }

    const navItems = [
        { label: 'الرئيسية', icon: Home, href: '/portal/home' },
        { label: 'عقودي', icon: FileText, href: '/portal/contracts' },
        { label: 'مدفوعاتي', icon: CreditCard, href: '/portal/payments' },
        { label: 'الصيانة', icon: PenTool, href: '/portal/maintenance' },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col" dir="rtl">
            {/* Mobile Top Bar */}
            <header className="bg-white shadow-sm p-4 flex justify-between items-center sticky top-0 z-10">
                <h1 className="font-bold text-lg text-primary">بوابة المستأجر</h1>
                <Button variant="ghost" size="sm" onClick={handleLogout} className="text-gray-500">
                    <LogOut size={16} />
                </Button>
            </header>

            {/* Main Content */}
            <main className="flex-1 p-4 pb-20">
                {children}
            </main>

            {/* Mobile Bottom Nav */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around p-2 z-20 shadow-[0_-2px_4px_rgba(0,0,0,0.05)]">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center p-2 rounded-lg transition-colors ${isActive ? 'text-primary bg-primary/5' : 'text-gray-500 hover:text-gray-900'
                                }`}
                        >
                            <item.icon size={20} />
                            <span className="text-xs mt-1 font-medium">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
