'use client';

import { useState, useEffect } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

export interface PermissionRow {
    module: string;
    canView: string;
    canEdit: string;
    canDelete: string;
    fieldGroups: {
        financial: boolean;
        contact: boolean;
        sensitive: boolean;
    };
}

interface PermissionsMatrixProps {
    permissions: PermissionRow[];
    onChange?: (permissions: PermissionRow[]) => void;
    readOnly?: boolean;
}

const MODULES = [
    { id: 'properties', label: 'العقارات' },
    { id: 'customers', label: 'العملاء' },
    { id: 'contracts', label: 'العقود' },
    { id: 'appointments', label: 'المواعيد' },
    { id: 'payments', label: 'المدفوعات' },
    { id: 'maintenance', label: 'الصيانة' },
    { id: 'users', label: 'المستخدمين' },
    { id: 'reports', label: 'التقارير' },
];

const ACCESS_LEVELS = [
    { value: 'all', label: 'الكل', color: 'bg-green-100 text-green-800' },
    { value: 'team', label: 'الفريق', color: 'bg-blue-100 text-blue-800' },
    { value: 'own', label: 'الخاص بي', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'assigned', label: 'المسند إلي', color: 'bg-purple-100 text-purple-800' },
    { value: 'none', label: 'لا يوجد', color: 'bg-gray-100 text-gray-800' },
];

export function PermissionsMatrix({ permissions, onChange, readOnly = false }: PermissionsMatrixProps) {
    const [localPermissions, setLocalPermissions] = useState<PermissionRow[]>([]);

    useEffect(() => {
        // Initialize permissions with defaults if missing modules
        const initialized = MODULES.map(mod => {
            const existing = permissions.find(p => p.module === mod.id);
            return existing || {
                module: mod.id,
                canView: 'none',
                canEdit: 'none',
                canDelete: 'none',
                fieldGroups: { financial: false, contact: false, sensitive: false }
            };
        });
        setLocalPermissions(initialized);
    }, [permissions]);

    const handleChange = (module: string, field: string, value: any) => {
        if (readOnly) return;

        const updated = localPermissions.map(p => {
            if (p.module === module) {
                if (field.startsWith('group_')) {
                    const groupName = field.replace('group_', '');
                    return {
                        ...p,
                        fieldGroups: { ...p.fieldGroups, [groupName]: value }
                    };
                }
                return { ...p, [field]: value };
            }
            return p;
        });

        setLocalPermissions(updated);
        if (onChange) onChange(updated);
    };

    const getLevelLabel = (value: string) => {
        return ACCESS_LEVELS.find(l => l.value === value)?.label || value;
    };

    const getLevelColor = (value: string) => {
        return ACCESS_LEVELS.find(l => l.value === value)?.color || 'bg-gray-100';
    };

    return (
        <div className="border rounded-lg overflow-hidden">
            <Table>
                <TableHeader>
                    <TableRow className="bg-gray-50">
                        <TableHead className="w-[150px] text-right">القسم</TableHead>
                        <TableHead className="text-center">عرض</TableHead>
                        <TableHead className="text-center">تعديل</TableHead>
                        <TableHead className="text-center">حذف</TableHead>
                        <TableHead className="text-center">بيانات مالية</TableHead>
                        <TableHead className="text-center">بيانات اتصال</TableHead>
                        <TableHead className="text-center">بيانات حساسة</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {localPermissions.map((perm) => (
                        <TableRow key={perm.module}>
                            <TableCell className="font-medium">
                                {MODULES.find(m => m.id === perm.module)?.label || perm.module}
                            </TableCell>

                            {/* View Permission */}
                            <TableCell>
                                {readOnly ? (
                                    <Badge variant="outline" className={getLevelColor(perm.canView)}>
                                        {getLevelLabel(perm.canView)}
                                    </Badge>
                                ) : (
                                    <Select
                                        value={perm.canView}
                                        onValueChange={(v) => handleChange(perm.module, 'canView', v)}
                                    >
                                        <SelectTrigger className="h-8 w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {ACCESS_LEVELS.map(level => (
                                                <SelectItem key={level.value} value={level.value}>
                                                    {level.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            </TableCell>

                            {/* Edit Permission */}
                            <TableCell>
                                {readOnly ? (
                                    <Badge variant="outline" className={getLevelColor(perm.canEdit)}>
                                        {getLevelLabel(perm.canEdit)}
                                    </Badge>
                                ) : (
                                    <Select
                                        value={perm.canEdit}
                                        onValueChange={(v) => handleChange(perm.module, 'canEdit', v)}
                                    >
                                        <SelectTrigger className="h-8 w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {ACCESS_LEVELS.map(level => (
                                                <SelectItem key={level.value} value={level.value}>
                                                    {level.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            </TableCell>

                            {/* Delete Permission */}
                            <TableCell>
                                {readOnly ? (
                                    <Badge variant="outline" className={getLevelColor(perm.canDelete)}>
                                        {getLevelLabel(perm.canDelete)}
                                    </Badge>
                                ) : (
                                    <Select
                                        value={perm.canDelete}
                                        onValueChange={(v) => handleChange(perm.module, 'canDelete', v)}
                                    >
                                        <SelectTrigger className="h-8 w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {ACCESS_LEVELS.map(level => (
                                                <SelectItem key={level.value} value={level.value}>
                                                    {level.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            </TableCell>

                            {/* Field Groups */}
                            <TableCell className="text-center">
                                <Checkbox
                                    checked={perm.fieldGroups?.financial}
                                    onCheckedChange={(c) => handleChange(perm.module, 'group_financial', c)}
                                    disabled={readOnly}
                                />
                            </TableCell>
                            <TableCell className="text-center">
                                <Checkbox
                                    checked={perm.fieldGroups?.contact}
                                    onCheckedChange={(c) => handleChange(perm.module, 'group_contact', c)}
                                    disabled={readOnly}
                                />
                            </TableCell>
                            <TableCell className="text-center">
                                <Checkbox
                                    checked={perm.fieldGroups?.sensitive}
                                    onCheckedChange={(c) => handleChange(perm.module, 'group_sensitive', c)}
                                    disabled={readOnly}
                                />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
