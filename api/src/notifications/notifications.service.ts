import { Injectable, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

interface CreateNotificationDto {
    type: string;
    title: string;
    message: string;
    link?: string;
    priority?: string;
    userId?: string; // NULL = broadcast
}

@Injectable()
export class NotificationsService {
    constructor(private supabase: SupabaseService) { }

    async create(officeId: string, dto: CreateNotificationDto) {
        const supabase = this.supabase.getClient();

        const { data, error } = await supabase
            .from('notifications')
            .insert({
                office_id: officeId,
                user_id: dto.userId || null,
                type: dto.type,
                title: dto.title,
                message: dto.message,
                link: dto.link || null,
                priority: dto.priority || 'normal',
                is_read: false,
                created_at: new Date().toISOString()
            })
            .select()
            .single();

        if (error) throw new BadRequestException(error.message);
        return data;
    }

    async findAll(officeId: string, userId: string, query?: any) {
        const supabase = this.supabase.getClient();
        const page = Math.max(1, Number(query?.page || 1));
        const limit = Math.min(50, Math.max(1, Number(query?.limit || 20)));
        const start = (page - 1) * limit;

        let queryBuilder = supabase
            .from('notifications')
            .select('*', { count: 'exact' })
            .eq('office_id', officeId)
            .or(`user_id.is.null,user_id.eq.${userId}`)
            .order('created_at', { ascending: false })
            .range(start, start + limit - 1);

        if (query?.unreadOnly === 'true') {
            queryBuilder = queryBuilder.eq('is_read', false);
        }

        const { data, error, count } = await queryBuilder;

        if (error) throw new BadRequestException(error.message);

        return {
            notifications: data || [],
            pagination: {
                page,
                limit,
                total: count || 0,
                totalPages: Math.ceil((count || 0) / limit)
            }
        };
    }

    async markAsRead(officeId: string, userId: string, notificationId: string) {
        const supabase = this.supabase.getClient();

        const { data, error } = await supabase
            .from('notifications')
            .update({
                is_read: true,
                read_at: new Date().toISOString()
            })
            .eq('id', notificationId)
            .eq('office_id', officeId)
            .or(`user_id.is.null,user_id.eq.${userId}`)
            .select()
            .single();

        if (error) throw new BadRequestException(error.message);
        return data;
    }

    async markAllAsRead(officeId: string, userId: string) {
        const supabase = this.supabase.getClient();

        const { error } = await supabase
            .from('notifications')
            .update({
                is_read: true,
                read_at: new Date().toISOString()
            })
            .eq('office_id', officeId)
            .or(`user_id.is.null,user_id.eq.${userId}`)
            .eq('is_read', false);

        if (error) throw new BadRequestException(error.message);
        return { success: true, message: 'جميع الإشعارات تم وضع علامة مقروءة' };
    }

    async getUnreadCount(officeId: string, userId: string) {
        const supabase = this.supabase.getClient();

        const { count, error } = await supabase
            .from('notifications')
            .select('*', { count: 'exact', head: true })
            .eq('office_id', officeId)
            .or(`user_id.is.null,user_id.eq.${userId}`)
            .eq('is_read', false);

        if (error) throw new BadRequestException(error.message);
        return { count: count || 0 };
    }

    async delete(officeId: string, userId: string, notificationId: string) {
        const supabase = this.supabase.getClient();

        const { error } = await supabase
            .from('notifications')
            .delete()
            .eq('id', notificationId)
            .eq('office_id', officeId)
            .eq('user_id', userId); // Only delete own notifications

        if (error) throw new BadRequestException(error.message);
        return { success: true };
    }
}
