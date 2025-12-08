import { Controller, Get, Post, Param, Query, Req, UseGuards, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InvoicesService } from './invoices.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Invoices')
@ApiBearerAuth()
@Controller('invoices')
@UseGuards(RolesGuard)
export class InvoicesController {
    constructor(private readonly invoicesService: InvoicesService) { }

    @Post('generate-from-payment/:paymentId')
    @ApiOperation({ summary: 'Generate ZATCA invoice from payment' })
    @Roles('system_admin', 'office_admin', 'manager', 'accountant')
    async generateFromPayment(@Req() req: any, @Param('paymentId') paymentId: string) {
        const officeId = req?.user?.office_id;
        return this.invoicesService.generateInvoiceFromPayment(officeId, paymentId);
    }

    @Post(':id/report-to-zatca')
    @ApiOperation({ summary: 'Report invoice to ZATCA platform' })
    @Roles('system_admin', 'office_admin', 'manager')
    async reportToZatca(@Req() req: any, @Param('id') invoiceId: string) {
        const officeId = req?.user?.office_id;
        return this.invoicesService.reportInvoiceToZATCA(officeId, invoiceId);
    }

    @Get()
    @Roles('office_admin', 'manager', 'accountant', 'staff')
    async listInvoices(@Req() req: any, @Query() filters: any) {
        const officeId = req.user.office_id;
        return this.invoicesService.listInvoices(officeId, filters);
    }

    @Get(':id')
    @Roles('office_admin', 'manager', 'accountant', 'staff')
    async getInvoice(@Req() req: any, @Param('id') id: string) {
        const officeId = req.user.office_id;
        return this.invoicesService.getInvoice(officeId, id);
    }
}
