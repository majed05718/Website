import { Controller, Get, Post, Body, Query, Req, UseGuards, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { FinancialsService } from './financials.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('financials')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FinancialsController {
    constructor(private readonly financialsService: FinancialsService) { }

    @Get('stats')
    @Roles('system_admin', 'office_admin', 'manager', 'accountant')
    async getStats(@Req() req: any, @Query('startDate') startDate: string, @Query('endDate') endDate: string) {
        const officeId = req.user?.office_id || req.user?.officeId;
        if (!officeId) throw new UnauthorizedException('Office ID required');
        return this.financialsService.getStats(officeId, startDate, endDate);
    }

    @Get('transactions')
    @Roles('system_admin', 'office_admin', 'manager', 'accountant')
    async getTransactions(@Req() req: any, @Query() filters: any) {
        const officeId = req.user?.office_id || req.user?.officeId;
        if (!officeId) throw new UnauthorizedException('Office ID required');
        return this.financialsService.getTransactions(officeId, filters);
    }

    @Post('transactions')
    @Roles('system_admin', 'office_admin', 'manager', 'accountant')
    async createTransaction(@Req() req: any, @Body() dto: any) {
        console.log('🔍 DEBUG: createTransaction hit with payload:', JSON.stringify(dto));
        const officeId = req.user?.office_id || req.user?.officeId;
        const userId = req.user?.sub || req.user?.id || req.user?.user_id;
        if (!officeId) throw new UnauthorizedException('Office ID required');
        return this.financialsService.createTransaction(officeId, userId, dto);
    }

    @Get('categories')
    async getCategories(@Req() req: any) {
        const officeId = req.user?.office_id || req.user?.officeId;
        if (!officeId) throw new UnauthorizedException('Office ID required');
        return this.financialsService.getCategories(officeId);
    }
}
