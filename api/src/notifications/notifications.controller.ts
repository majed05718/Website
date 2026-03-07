import { Controller, Get, Post, Patch, Delete, Body, Param, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
@UseGuards(RolesGuard)
export class NotificationsController {
    constructor(private readonly notificationsService: NotificationsService) { }

    @Get()
    @ApiOperation({ summary: 'جلب الإشعارات' })
    @Roles('system_admin', 'office_admin', 'manager', 'staff', 'accountant')
    async findAll(@Req() req: any, @Query() query: any) {
        const officeId = req?.user?.office_id;
        const userId = req?.user?.id || req?.user?.sub;
        return this.notificationsService.findAll(officeId, userId, query);
    }

    @Get('unread-count')
    @ApiOperation({ summary: 'عدد الإشعارات غير المقروءة' })
    @Roles('system_admin', 'office_admin', 'manager', 'staff', 'accountant')
    async getUnreadCount(@Req() req: any) {
        const officeId = req?.user?.office_id;
        const userId = req?.user?.id || req?.user?.sub;
        return this.notificationsService.getUnreadCount(officeId, userId);
    }

    @Post()
    @ApiOperation({ summary: 'إنشاء إشعار' })
    @Roles('system_admin', 'office_admin', 'manager')
    async create(@Req() req: any, @Body() dto: any) {
        const officeId = req?.user?.office_id;
        return this.notificationsService.create(officeId, dto);
    }

    @Patch(':id/read')
    @ApiOperation({ summary: 'وضع علامة مقروءة' })
    @Roles('system_admin', 'office_admin', 'manager', 'staff', 'accountant')
    async markAsRead(@Req() req: any, @Param('id') id: string) {
        const officeId = req?.user?.office_id;
        const userId = req?.user?.id || req?.user?.sub;
        return this.notificationsService.markAsRead(officeId, userId, id);
    }

    @Patch('read-all')
    @ApiOperation({ summary: 'وضع علامة مقروءة للكل' })
    @Roles('system_admin', 'office_admin', 'manager', 'staff', 'accountant')
    async markAllAsRead(@Req() req: any) {
        const officeId = req?.user?.office_id;
        const userId = req?.user?.id || req?.user?.sub;
        return this.notificationsService.markAllAsRead(officeId, userId);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'حذف إشعار' })
    @Roles('system_admin', 'office_admin', 'manager', 'staff', 'accountant')
    async delete(@Req() req: any, @Param('id') id: string) {
        const officeId = req?.user?.office_id;
        const userId = req?.user?.id || req?.user?.sub;
        return this.notificationsService.delete(officeId, userId, id);
    }
}
