import { Controller, Get, Post, Param, Query, Req, UseGuards, HttpCode } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('invoices')
@UseGuards(RolesGuard)
export class InvoicesController {
    constructor(private readonly invoicesService: InvoicesService) { }

    @Post('generate/:paymentId')
    @Roles('office_admin', 'manager', 'accountant')
    async generateInvoice(@Req() req: any, @Param('paymentId') paymentId: string) {
        const officeId = req.user.office_id;
        return this.invoicesService.generateInvoiceFromPayment(officeId, paymentId);
    }

    @Post('report/:invoiceId')
    @Roles('office_admin', 'manager', 'accountant')
    @HttpCode(200)
    async reportToZATCA(@Req() req: any, @Param('invoiceId') invoiceId: string) {
        const officeId = req.user.office_id;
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
