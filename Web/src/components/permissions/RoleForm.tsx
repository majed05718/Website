'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { PermissionsMatrix, PermissionRow } from './PermissionsMatrix';
import { SystemRole } from '@/lib/api/permissions';

const roleSchema = z.object({
    name: z.string().min(3, 'الاسم يجب أن يكون 3 أحرف على الأقل').regex(/^[a-zA-Z0-9_]+$/, 'يجب استخدام أحرف إنجليزية وأرقام و _ فقط'),
    displayNameAr: z.string().min(3, 'الاسم العربي مطلوب'),
    displayNameEn: z.string().optional(),
    description: z.string().optional(),
    basedOnRole: z.string().optional(),
});

type RoleFormValues = z.infer<typeof roleSchema>;

interface RoleFormProps {
    initialData?: any;
    systemRoles: SystemRole[];
    onSubmit: (data: any) => void;
    onCancel: () => void;
    isLoading?: boolean;
}

export function RoleForm({ initialData, systemRoles, onSubmit, onCancel, isLoading }: RoleFormProps) {
    const [permissions, setPermissions] = useState<PermissionRow[]>([]);

    const form = useForm<RoleFormValues>({
        resolver: zodResolver(roleSchema),
        defaultValues: {
            name: initialData?.name || '',
            displayNameAr: initialData?.display_name_ar || '',
            displayNameEn: initialData?.display_name_en || '',
            description: initialData?.description || '',
            basedOnRole: initialData?.based_on_role || '',
        },
    });

    useEffect(() => {
        if (initialData?.permissions) {
            setPermissions(initialData.permissions);
        }
    }, [initialData]);

    const handleSubmit = (data: RoleFormValues) => {
        onSubmit({
            ...data,
            permissions,
        });
    };

    // When template role changes, load its permissions (mock logic for now, ideally fetch from API)
    const handleTemplateChange = (roleId: string) => {
        form.setValue('basedOnRole', roleId);
        // In a real app, we would fetch the template permissions here
        // For now, we just keep current permissions or reset
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>الاسم البرمجي (System Name)</FormLabel>
                                <FormControl>
                                    <Input placeholder="custom_role_name" {...field} disabled={!!initialData} />
                                </FormControl>
                                <FormDescription>
                                    يستخدم في الكود، يجب أن يكون بالإنجليزية وفريداً
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="displayNameAr"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>الاسم بالعربية</FormLabel>
                                <FormControl>
                                    <Input placeholder="مدير مبيعات خاص" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="displayNameEn"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>الاسم بالإنجليزية (اختياري)</FormLabel>
                                <FormControl>
                                    <Input placeholder="Special Sales Manager" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {!initialData && (
                        <FormField
                            control={form.control}
                            name="basedOnRole"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>نسخ من دور موجود (قالب)</FormLabel>
                                    <Select onValueChange={handleTemplateChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="اختر دور..." />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {systemRoles.map((role) => (
                                                <SelectItem key={role.id} value={role.id}>
                                                    {role.display_name_ar}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormDescription>
                                        سيتم نسخ الصلاحيات من هذا الدور كنقطة بداية
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}
                </div>

                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>الوصف</FormLabel>
                            <FormControl>
                                <Textarea placeholder="وصف مهام هذا الدور..." {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="space-y-4">
                    <h3 className="text-lg font-medium">الصلاحيات</h3>
                    <PermissionsMatrix
                        permissions={permissions}
                        onChange={setPermissions}
                    />
                </div>

                <div className="flex justify-end gap-4 pt-4 border-t">
                    <Button type="button" variant="outline" onClick={onCancel}>
                        إلغاء
                    </Button>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? 'جاري الحفظ...' : 'حفظ الدور'}
                    </Button>
                </div>
            </form>
        </Form>
    );
}
