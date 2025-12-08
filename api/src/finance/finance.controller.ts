
import { Controller, Get, Post, Body, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { FinanceService } from './finance.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Finance')
@ApiBearerAuth()
@Controller('finance')
@UseGuards(RolesGuard)
export class FinanceController {
    constructor(private readonly financeService: FinanceService) { }

    @Post('expenses')
    @ApiOperation({ summary: 'Record a new expense' })
    @Roles('office_admin', 'manager', 'accountant')
    async createExpense(@Req() req: any, @Body() dto: CreateExpenseDto) {
        const officeId = req?.user?.office_id;
        const userId = req?.user?.id;
        return this.financeService.createExpense(officeId, userId, dto);
    }

    @Get('expenses')
    @ApiOperation({ summary: 'List expenses with Date Range filtering' })
    @ApiQuery({ name: 'start_date', required: false })
    @ApiQuery({ name: 'end_date', required: false })
    @ApiQuery({ name: 'category', required: false })
    @Roles('office_admin', 'manager', 'accountant', 'owner')
    async getExpenses(
        @Req() req: any,
        @Query('start_date') startDate?: string,
        @Query('end_date') endDate?: string,
        @Query('category') category?: string
    ) {
        const officeId = req?.user?.office_id;
        return this.financeService.getExpenses(officeId, { start_date: startDate, end_date: endDate, category });
    }

    @Post('owner-statements')
    @ApiOperation({ summary: 'Generate Owner Settlement Statement' })
    @Roles('office_admin', 'manager', 'accountant')
    async generateStatement(@Req() req: any, @Body() body: { property_id: string, start_date: string, end_date: string, owner_id: string }) {
        const officeId = req?.user?.office_id;
        const userId = req?.user?.id;
        return this.financeService.generateOwnerStatement(officeId, userId, {
            propertyId: body.property_id,
            startDate: body.start_date,
            endDate: body.end_date,
            ownerId: body.owner_id
        });
    }

    @Get('pnl')
    @ApiOperation({ summary: 'Get Profit & Loss Report' })
    @ApiQuery({ name: 'start_date', required: false })
    @ApiQuery({ name: 'end_date', required: false })
    @Roles('office_admin', 'manager', 'accountant', 'owner')
    async getPnL(
        @Req() req: any,
        @Query('start_date') startDate?: string,
        @Query('end_date') endDate?: string
    ) {
        const officeId = req?.user?.office_id;
        return this.financeService.getPnL(officeId, startDate, endDate);
    }
}
