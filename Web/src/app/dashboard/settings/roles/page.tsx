'use client';

import { useState, useEffect } from 'react';
import { Plus, Shield, Edit, Trash2, Users, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RoleForm } from '@/components/permissions/RoleForm';
import { permissionsApi, SystemRole, CustomRole } from '@/lib/api/permissions';
import { toast } from 'sonner';

export default function RolesPage() {
    const [systemRoles, setSystemRoles] = useState<SystemRole[]>([]);
    const [customRoles, setCustomRoles] = useState<CustomRole[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<CustomRole | null>(null);
    const [deletingRole, setDeletingRole] = useState<CustomRole | null>(null);
    const [formLoading, setFormLoading] = useState(false);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [sys, cust] = await Promise.all([
                permissionsApi.getSystemRoles(),
                permissionsApi.getCustomRoles(),
            ]);
            setSystemRoles(sys);
            setCustomRoles(cust);
        } catch (error) {
            console.error(error);
            toast.error('فشل تحميل الأدوار');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreate = async (data: any) => {
        try {
            setFormLoading(true);
            await permissionsApi.createRole(data);
            toast.success('تم إنشاء الدور بنجاح');
            setIsCreateOpen(false);
            fetchData();
        } catch (error) {
            console.error(error);
            toast.error('فشل إنشاء الدور');
        } finally {
            setFormLoading(false);
        }
    };

    const handleUpdate = async (data: any) => {
        if (!editingRole) return;
        try {
            setFormLoading(true);
            await permissionsApi.updateRole(editingRole.id, data);
            toast.success('تم تحديث الدور بنجاح');
            setEditingRole(null);
            fetchData();
        } catch (error) {
            console.error(error);
            toast.error('فشل تحديث الدور');
        } finally {
            setFormLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!deletingRole) return;
        try {
            await permissionsApi.deleteRole(deletingRole.id);
            toast.success('تم حذف الدور بنجاح');
            setDeletingRole(null);
            fetchData();
        } catch (error) {
            console.error(error);
            toast.error('فشل حذف الدور. تأكد من عدم وجود مستخدمين مرتبطين به.');
        }
    };

    const handleEditClick = async (role: CustomRole) => {
        try {
            const permissions = await permissionsApi.getRolePermissions(role.id, 'custom');
            setEditingRole({ ...role, permissions } as any);
        } catch (error) {
            toast.error('فشل تحميل تفاصيل الدور');
        }
    };

    if (loading) {
        return <div className="p-8 text-center">جاري التحميل...</div>;
    }

    return (
        <div className="container mx-auto p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">إدارة الأدوار والصلاحيات</h1>
                    <p className="text-muted-foreground mt-2">
                        تحكم كامل في صلاحيات الوصول للموديولات والبيانات
                    </p>
                </div>
                <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
                    <Plus className="w-4 h-4" />
                    دور جديد
                </Button>
            </div>

            <Tabs defaultValue="custom" className="space-y-6">
                <TabsList>
                    <TabsTrigger value="custom">الأدوار المخصصة ({customRoles.length})</TabsTrigger>
                    <TabsTrigger value="system">أدوار النظام ({systemRoles.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="custom" className="space-y-4">
                    {customRoles.length === 0 ? (
                        <Card className="p-12 text-center border-dashed">
                            <div className="flex flex-col items-center gap-4">
                                <Shield className="w-12 h-12 text-gray-300" />
                                <h3 className="text-lg font-semibold">لا توجد أدوار مخصصة</h3>
                                <p className="text-muted-foreground">
                                    قم بإنشاء أدوار مخصصة لتلبية احتياجات فريقك بدقة
                                </p>
                                <Button variant="outline" onClick={() => setIsCreateOpen(true)}>
                                    إنشاء أول دور
                                </Button>
                            </div>
                        </Card>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {customRoles.map((role) => (
                                <Card key={role.id} className="relative group hover:shadow-md transition-shadow">
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-2">
                                                <Shield className="w-5 h-5 text-primary" />
                                                <CardTitle className="text-xl">{role.display_name_ar}</CardTitle>
                                            </div>
                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-blue-600"
                                                    onClick={() => handleEditClick(role)}
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-red-600"
                                                    onClick={() => setDeletingRole(role)}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                        <CardDescription>{role.description || 'لا يوجد وصف'}</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                                            <Badge variant="secondary" className="font-normal">
                                                {role.name}
                                            </Badge>
                                            {role.based_on_role && (
                                                <Badge variant="outline" className="font-normal gap-1">
                                                    <Copy className="w-3 h-3" />
                                                    مبني على قالب
                                                </Badge>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="system" className="space-y-4">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {systemRoles.map((role) => (
                            <Card key={role.id} className="bg-gray-50/50">
                                <CardHeader>
                                    <div className="flex items-center gap-2">
                                        <Shield className="w-5 h-5 text-gray-500" />
                                        <CardTitle className="text-xl">{role.display_name_ar}</CardTitle>
                                    </div>
                                    <CardDescription>{role.description}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Badge variant="outline" className="bg-white">
                                        نظام (غير قابل للتعديل)
                                    </Badge>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
            </Tabs>

            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>إنشاء دور جديد</DialogTitle>
                        <DialogDescription>
                            قم بتحديد صلاحيات الدور بدقة. يمكنك البدء من قالب جاهز.
                        </DialogDescription>
                    </DialogHeader>
                    <RoleForm
                        systemRoles={systemRoles}
                        onSubmit={handleCreate}
                        onCancel={() => setIsCreateOpen(false)}
                        isLoading={formLoading}
                    />
                </DialogContent>
            </Dialog>

            <Dialog open={!!editingRole} onOpenChange={(open) => !open && setEditingRole(null)}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>تعديل الدور: {editingRole?.display_name_ar}</DialogTitle>
                    </DialogHeader>
                    {editingRole && (
                        <RoleForm
                            initialData={editingRole}
                            systemRoles={systemRoles}
                            onSubmit={handleUpdate}
                            onCancel={() => setEditingRole(null)}
                            isLoading={formLoading}
                        />
                    )}
                </DialogContent>
            </Dialog>

            <AlertDialog open={!!deletingRole} onOpenChange={(open) => !open && setDeletingRole(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>هل أنت متأكد من حذف هذا الدور؟</AlertDialogTitle>
                        <AlertDialogDescription>
                            سيتم حذف الدور "{deletingRole?.display_name_ar}" نهائياً. لا يمكن التراجع عن هذا الإجراء.
                            تأكد من عدم وجود مستخدمين مرتبطين بهذا الدور.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>إلغاء</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-red-600 hover:bg-red-700"
                            onClick={handleDelete}
                        >
                            حذف
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
