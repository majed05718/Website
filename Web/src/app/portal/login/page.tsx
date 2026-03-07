
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AlertCircle, Loader2 } from 'lucide-react';

export default function TenantLoginPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        national_id: '',
        contract_number: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            // Direct fetch to the API port (4000) or via Next Proxy.
            // Assuming NEXT_PUBLIC_API_URL is configured or using relative /api if proxy exists.
            // For verification environment, I'll use direct localhost:4000 or relative if proxy is set.
            // Let's try relative '/api/...' assuming standard proxy setup, falling back to env.

            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

            const res = await fetch(`${apiUrl}/portal/tenant/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Invalid credentials');
            }

            // Store Token
            localStorage.setItem('tenant_token', data.access_token);
            localStorage.setItem('tenant_name', data.tenant_name);

            // Redirect
            router.push('/portal/home');

        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4" dir="rtl">
            <Card className="w-full max-w-md shadow-lg">
                <CardHeader className="text-center space-y-2">
                    <CardTitle className="text-2xl font-bold text-primary">بوابة المستأجرين</CardTitle>
                    <CardDescription>
                        سجل دخولك لمتابعة عقودك ودفعاتك وطلبات الصيانة
                    </CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4">
                        {error && (
                            <div className="bg-red-50 text-red-600 p-3 rounded-md flex items-center gap-2 text-sm">
                                <AlertCircle size={16} />
                                {error}
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="national_id">رقم الهوية / السجل التجاري</Label>
                            <Input
                                id="national_id"
                                placeholder="أدخل رقم الهوية المسجل في العقد"
                                value={formData.national_id}
                                onChange={(e) => setFormData({ ...formData, national_id: e.target.value })}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="contract_number">رقم العقد</Label>
                            <Input
                                id="contract_number"
                                placeholder="CN-2024-..."
                                value={formData.contract_number}
                                onChange={(e) => setFormData({ ...formData, contract_number: e.target.value })}
                                required
                            />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full" type="submit" disabled={isLoading}>
                            {isLoading ? <Loader2 className="animate-spin ml-2" size={16} /> : null}
                            تسجيل الدخول
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
