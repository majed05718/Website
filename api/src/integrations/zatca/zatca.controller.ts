import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ZatcaService, InvoiceData } from './zatca.service';
import { RolesGuard } from '../../auth/roles.guard';
import { Roles } from '../../auth/roles.decorator';

@ApiTags('ZATCA')
@ApiBearerAuth()
@Controller('zatca')
@UseGuards(RolesGuard)
export class ZatcaController {
    constructor(private readonly zatcaService: ZatcaService) { }

    @Post('qr')
    @ApiOperation({ summary: 'Generate QR Code (Phase 1 - 5 fields)' })
    @Roles('system_admin', 'office_admin', 'manager', 'accountant')
    generateQr(@Body() body: { seller: string; vat: string; time: string; total: string; vat_total: string }) {
        const qr = this.zatcaService.generateQrCode(body.seller, body.vat, body.time, body.total, body.vat_total);
        return { qr_code_base64: qr };
    }

    @Post('qr-with-hash')
    @ApiOperation({ summary: 'Generate QR Code with Hash (Phase 2 - 6 fields)' })
    @Roles('system_admin', 'office_admin', 'manager', 'accountant')
    generateQrWithHash(@Body() body: {
        seller: string;
        vat: string;
        timestamp: string;
        total: string;
        vat_total: string;
        invoice_hash: string;
    }) {
        const qr = this.zatcaService.generateQrCodeWithHash(
            body.seller,
            body.vat,
            body.timestamp,
            body.total,
            body.vat_total,
            body.invoice_hash
        );
        return { qr_code_base64: qr };
    }

    @Post('invoice-xml')
    @ApiOperation({ summary: 'Generate ZATCA-compliant XML invoice (UBL 2.1)' })
    @Roles('system_admin', 'office_admin', 'manager', 'accountant')
    generateInvoiceXml(@Body() invoiceData: InvoiceData) {
        const xml = this.zatcaService.generateInvoiceXML(invoiceData);
        const hash = this.zatcaService.generateInvoiceHash(xml);
        const qr = this.zatcaService.generateQrCodeWithHash(
            invoiceData.sellerName,
            invoiceData.sellerVatNumber,
            invoiceData.issueDate,
            invoiceData.totalAmount.toFixed(2),
            invoiceData.vatAmount.toFixed(2),
            hash
        );

        return {
            invoice_xml: xml,
            invoice_hash: hash,
            qr_code_base64: qr
        };
    }

    @Post('sign-invoice')
    @ApiOperation({ summary: 'Sign invoice XML with digital signature' })
    @Roles('system_admin', 'office_admin')
    async signInvoice(@Body() body: { invoice_xml: string }) {
        try {
            const signedXml = await this.zatcaService.signInvoiceXML(body.invoice_xml);
            return { signed_xml: signedXml };
        } catch (error) {
            return {
                success: false,
                error: error.message,
                message: 'Certificate not configured. See docs for setup instructions.'
            };
        }
    }

    @Post('validate-invoice')
    @ApiOperation({ summary: 'Validate invoice format (basic checks)' })
    @Roles('system_admin', 'office_admin', 'manager', 'accountant')
    validateInvoice(@Body() body: { invoice_xml: string }) {
        // Basic validation - XML well-formed, contains required fields
        try {
            const hasRequiredTags = [
                'Invoice',
                'cbc:ID',
                'cbc:IssueDate',
                'cac:AccountingSupplierParty',
                'cac:AccountingCustomerParty',
                'cac:TaxTotal',
                'cac:LegalMonetaryTotal'
            ].every(tag => body.invoice_xml.includes(tag));

            return {
                valid: hasRequiredTags,
                message: hasRequiredTags ? 'Invoice passes basic validation' : 'Invoice missing required fields'
            };
        } catch (error) {
            return {
                valid: false,
                error: error.message
            };
        }
    }
}
