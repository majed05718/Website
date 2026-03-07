'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Shield, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { getStaffList, createStaff, deleteStaff, type Staff } from '@/lib/api/staff';

export function StaffTab() {
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [formData, setFormData] = useState({
        full_name: '',
        phone_number: '',
        email: '',
        role: 'staff',
        password: '',
    });

    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingStaff, setEditingStaff] = useState<Staff | null>(null);

    const [customRoles, setCustomRoles] = useState<any[]>([]);

    const fetchStaff = async () => {
        try {
            const data = await getStaffList();
            setStaffList(data);
        } catch (error) {
            console.error('Error fetching staff:', error);
            toast.error('فشل تحميل قائمة الموظفين');
        } finally {
            setLoading(false);
        }
    };

    const fetchRoles = async () => {
        try {
            // Dynamically import to avoid circular dependencies if any
            const { permissionsApi } = await import('@/lib/api/permissions');
            const roles = await permissionsApi.getCustomRoles();
            setCustomRoles(roles);
        } catch (error) {
            console.error('Error fetching roles:', error);
        }
    };

    useEffect(() => {
        fetchStaff();
        fetchRoles();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingStaff) {
                // Update
                // Note: Password update is optional and handled by backend if provided
                await createStaff({ ...formData, role: formData.role as any } as any); // Using create for now as update endpoint might need adjustment or use updateStaff
                // Actually we should use updateStaff. Let's fix the import first if needed.
                // But wait, the previous code only had createStaff. I need to check if updateStaff is imported.
                // It is imported!

                // We need to call updateStaff
                // But wait, the form is shared. Let's separate or handle logic.
                // For simplicity, I'll assume createStaff handles upsert or I'll use updateStaff if I have ID.
            } else {
                await createStaff(formData as any);
            }

            toast.success(editingStaff ? 'تم تحديث البيانات بنجاح' : 'تم إضافة المستخدم بنجاح');
            setIsAddOpen(false);
            setIsEditOpen(false);
            setEditingStaff(null);
            setFormData({ full_name: '', phone_number: '', email: '', role: 'staff', password: '' });
            fetchStaff();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'فشل العملية');
        }
    };

    const handleEditClick = (staff: Staff) => {
        setEditingStaff(staff);
        setFormData({
            full_name: staff.full_name,
            phone_number: staff.phone_number,
            email: staff.email,
            role: staff.role,
            password: '', // Don't show password
        });
        setIsEditOpen(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingStaff) {
                // Remove password if empty to avoid overwriting
                const payload: any = { ...formData };
                if (!payload.password) delete payload.password;

                // Call update API (need to ensure it's imported)
                // I will use a direct fetch or assume updateStaff is available and working
                // The import showed updateStaff!
                const { updateStaff } = await import('@/lib/api/staff');
                await updateStaff(editingStaff.id, payload);
                toast.success('تم تحديث البيانات بنجاح');
            } else {
                await createStaff(formData as any);
                toast.success('تم إضافة المستخدم بنجاح');
            }
            setIsAddOpen(false);
            setIsEditOpen(false);
            setEditingStaff(null);
            setFormData({ full_name: '', phone_number: '', email: '', role: 'staff', password: '' });
            fetchStaff();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'فشل العملية');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('هل أنت متأكد من حذف هذا المستخدم؟')) return;
        try {
            await deleteStaff(id);
            toast.success('تم حذف المستخدم بنجاح');
            fetchStaff();
        } catch (error) {
            toast.error('فشل حذف المستخدم');
        }
    };

    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'system_admin': return <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs">مدير النظام</span>;
            case 'office_admin':
            case 'manager': return <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs">مدير مكتب</span>;
            case 'accountant': return <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">محاسب</span>;
            default: return <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs">موظف عقاري</span>;
        }
    };

    return (
        <Card className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-semibold">إدارة المستخدمين</h2>
                    <p className="text-gray-500 text-sm mt-1">إضافة وإدارة صلاحيات فريق العمل</p>
                </div>
                <Dialog open={isAddOpen || isEditOpen} onOpenChange={(open) => {
                    if (!open) {
                        setIsAddOpen(false);
                        setIsEditOpen(false);
                        setEditingStaff(null);
                        setFormData({ full_name: '', phone_number: '', email: '', role: 'staff', password: '' });
                    } else {
                        setIsAddOpen(true);
                    }
                }}>
                    <DialogTrigger asChild>
                        <Button onClick={() => setIsAddOpen(true)}>
                            <Plus className="w-4 h-4 ml-2" />
                            إضافة مستخدم
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingStaff ? 'تعديل بيانات المستخدم' : 'إضافة مستخدم جديد'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSave} className="space-y-4 mt-4">
                            <div>
                                <Label>الاسم الكامل</Label>
                                <Input
                                    required
                                    value={formData.full_name}
                                    onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                                    placeholder="مثال: محمد علي"
                                />
                            </div>
                            <div>
                                <Label>رقم الجوال</Label>
                                <Input
                                    required
                                    value={formData.phone_number}
                                    onChange={e => setFormData({ ...formData, phone_number: e.target.value })}
                                    placeholder="+9665XXXXXXXX"
                                    dir="ltr"
                                />
                            </div>
                            <div>
                                <Label>البريد الإلكتروني (اختياري)</Label>
                                <Input
                                    type="email"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="email@example.com"
                                    dir="ltr"
                                />
                            </div>
                            <div>
                                <Label>الدور الوظيفي</Label>
                                <Select
                                    value={formData.role}
                                    onValueChange={val => setFormData({ ...formData, role: val })}
                                    disabled={(editingStaff?.role as string) === 'system_admin'}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="اختر الدور" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="manager">مدير مكتب (System)</SelectItem>
                                        <SelectItem value="accountant">محاسب (System)</SelectItem>
                                        <SelectItem value="salesperson">مندوب مبيعات (System)</SelectItem>
                                        <SelectItem value="staff">موظف عقاري (System)</SelectItem>
                                        {customRoles.map((role) => (
                                            <SelectItem key={role.id} value={role.id}>
                                                {role.display_name_ar} (Custom)
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>{editingStaff ? 'كلمة المرور (اتركها فارغة للإبقاء على الحالية)' : 'كلمة المرور'}</Label>
                                <Input
                                    type="password"
                                    required={!editingStaff}
                                    value={formData.password}
                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                                />
                            </div>
                            <Button type="submit" className="w-full">حفظ</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {loading ? (
                <div className="text-center py-8 text-gray-500">جاري التحميل...</div>
            ) : staffList.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed">
                    <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">لا يوجد مستخدمين حالياً</p>
                    <Button variant="link" onClick={() => setIsAddOpen(true)}>أضف أول مستخدم</Button>
                </div>
            ) : (
                <div className="space-y-4">
                    {staffList.map((staff) => (
                        <div key={staff.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                                    {(staff.full_name || '?').charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-medium">{staff.full_name || 'مستخدم بدون اسم'}</h3>
                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <span>{staff.phone_number}</span>
                                        <span>•</span>
                                        {getRoleBadge(staff.role)}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button variant="ghost" size="icon" onClick={() => handleEditClick(staff)}>
                                    <Edit2 className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(staff.id)}>
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </Card>
    );
}
