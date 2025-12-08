'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Mail, Phone, Building, Shield, Save } from 'lucide-react';

export default function ProfilePage() {
    const [user, setUser] = useState({
        name: '',
        email: '',
        phone: '',
        office: '',
        role: '',
    });

    useEffect(() => {
        // TODO: Fetch user profile from API
        // Placeholder data
        setUser({
            name: 'مستخدم تجريبي',
            email: 'user@example.com',
            phone: '+966 50 123 4567',
            office: 'مكتب الرياض العقاري',
            role: 'مدير',
        });
    }, []);

    const handleSave = () => {
        // TODO: Save profile to API
        alert('تم حفظ التغييرات');
    };

    return (
        <div className="container mx-auto p-6 space-y-6 max-w-4xl">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">الملف الشخصي</h1>
                <p className="text-muted-foreground mt-2">
                    إدارة معلوماتك الشخصية وإعدادات الحساب
                </p>
            </div>

            <div className="flex items-center gap-6 p-6 bg-card rounded-lg border">
                <Avatar className="h-24 w-24">
                    <AvatarImage src="/placeholder-avatar.jpg" alt={user.name} />
                    <AvatarFallback className="text-2xl">{user.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                    <h2 className="text-2xl font-bold">{user.name}</h2>
                    <p className="text-muted-foreground">{user.email}</p>
                    <div className="flex items-center gap-2 mt-2">
                        <Shield className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">{user.role}</span>
                    </div>
                </div>
                <Button>تغيير الصورة</Button>
            </div>

            <Tabs defaultValue="personal" className="space-y-6">
                <TabsList>
                    <TabsTrigger value="personal">المعلومات الشخصية</TabsTrigger>
                    <TabsTrigger value="security">الأمان</TabsTrigger>
                    <TabsTrigger value="notifications">الإشعارات</TabsTrigger>
                </TabsList>

                <TabsContent value="personal">
                    <Card>
                        <CardHeader>
                            <CardTitle>المعلومات الشخصية</CardTitle>
                            <CardDescription>
                                قم بتحديث معلوماتك الشخصية هنا
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="name">
                                        <User className="inline h-4 w-4 mr-2" />
                                        الاسم الكامل
                                    </Label>
                                    <Input
                                        id="name"
                                        value={user.name}
                                        onChange={(e) => setUser({ ...user, name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">
                                        <Mail className="inline h-4 w-4 mr-2" />
                                        البريد الإلكتروني
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={user.email}
                                        onChange={(e) => setUser({ ...user, email: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">
                                        <Phone className="inline h-4 w-4 mr-2" />
                                        رقم الهاتف
                                    </Label>
                                    <Input
                                        id="phone"
                                        value={user.phone}
                                        onChange={(e) => setUser({ ...user, phone: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="office">
                                        <Building className="inline h-4 w-4 mr-2" />
                                        المكتب
                                    </Label>
                                    <Input id="office" value={user.office} disabled />
                                </div>
                            </div>
                            <Button onClick={handleSave} className="w-full md:w-auto">
                                <Save className="mr-2 h-4 w-4" />
                                حفظ التغييرات
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="security">
                    <Card>
                        <CardHeader>
                            <CardTitle>الأمان وكلمة المرور</CardTitle>
                            <CardDescription>
                                إدارة كلمة المرور وإعدادات الأمان
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="current-password">كلمة المرور الحالية</Label>
                                <Input id="current-password" type="password" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="new-password">كلمة المرور الجديدة</Label>
                                <Input id="new-password" type="password" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirm-password">تأكيد كلمة المرور</Label>
                                <Input id="confirm-password" type="password" />
                            </div>
                            <Button className="w-full md:w-auto">تحديث كلمة المرور</Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="notifications">
                    <Card>
                        <CardHeader>
                            <CardTitle>إعدادات الإشعارات</CardTitle>
                            <CardDescription>
                                اختر كيف تريد تلقي الإشعارات
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">
                                جاري العمل على هذه الميزة...
                            </p>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
