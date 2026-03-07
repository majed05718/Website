'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface DashboardWidgetProps {
    title: string;
    children: React.ReactNode;
    className?: string;
    loading?: boolean;
    icon?: React.ReactNode;
    action?: React.ReactNode;
}

export function DashboardWidget({
    title,
    children,
    className,
    loading = false,
    icon,
    action,
}: DashboardWidgetProps) {
    return (
        <Card className={cn('h-full flex flex-col', className)}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center gap-2">
                    {icon && <div className="text-muted-foreground">{icon}</div>}
                    <CardTitle className="text-sm font-medium">{title}</CardTitle>
                </div>
                {action}
            </CardHeader>
            <CardContent className="flex-1 overflow-hidden">
                {loading ? (
                    <div className="h-full flex items-center justify-center min-h-[100px]">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                ) : (
                    children
                )}
            </CardContent>
        </Card>
    );
}
