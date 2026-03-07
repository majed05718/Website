import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { ZatcaService } from '../integrations/zatca/zatca.service';

@Injectable()
export class InvoicesService {
    constructor(
        private readonly supabase: SupabaseService,
        private readonly zatcaService: ZatcaService
    ) { }

    /**
     * Generate and store ZATCA-compliant invoice from payment
     */
    async generateInvoiceFromPayment(officeId: string, paymentId: string): Promise<any> {
        const supabase = this.supabase.getClient();

        // Fetch payment with related data
        const { data: payment, error: paymentError } = await supabase
            .from('rental_payments')
            .select(`
                *,
                contract:rental_contracts(
                    *,
                    property:properties(*)
                )
            `)
            .eq('id', paymentId)
            .eq('office_id', officeId)
            .single();

        if (paymentError || !payment) {
            throw new NotFoundException('Payment not found');
        }

        if (payment.status !== 'paid') {
            throw new BadRequestException('Cannot generate invoice for unpaid payment');
        }

        const contract = payment.contract;
        const property = contract.property;

        // Generate invoice number
        const invoiceNumber = await this.generateInvoiceNumber(officeId);

        // Prepare invoice data
        const vatRate = 0.15;
        const totalWithVat = Number(payment.amount_paid);
        const vatAmount = totalWithVat * (vatRate / (1 + vatRate));
        const totalWithoutVat = totalWithVat - vatAmount;

        const invoiceData = {
            invoiceId: invoiceNumber,
            issueDate: new Date().toISOString().split('T')[0],
            sellerName: process.env.OFFICE_LEGAL_NAME || 'المكتب العقاري',
            sellerVatNumber: process.env.OFFICE_VAT_NUMBER || '300000000000003',
            sellerCRNumber: process.env.OFFICE_CR_NUMBER || '1234567890',
            buyerName: payment.tenant_name || 'غير محدد',
            buyerNationalId: payment.tenant_national_id || '0000000000',
            totalAmount: totalWithVat,
            vatAmount: vatAmount,
            lineItems: [
                {
                    description: `إيجار ${property.title} - ${payment.payment_period}`,
                    quantity: 1,
                    unitPrice: totalWithoutVat,
                    vatRate: 15
                }
            ]
        };

        // Generate XML
        const invoiceXml = this.zatcaService.generateInvoiceXML(invoiceData);

        // Generate hash
        const invoiceHash = this.zatcaService.generateInvoiceHash(invoiceXml);

        // Generate QR code
        const qrCode = this.zatcaService.generateQrCodeWithHash(
            invoiceData.sellerName,
            invoiceData.sellerVatNumber,
            new Date().toISOString(),
            invoiceData.totalAmount.toFixed(2),
            invoiceData.vatAmount.toFixed(2),
            invoiceHash
        );

        // Sign XML (if certificates available)
        let signedXml = invoiceXml;
        try {
            signedXml = await this.zatcaService.signInvoiceXML(invoiceXml);
        } catch (error) {
            console.warn('XML signing skipped:', error.message);
        }

        // Store invoice
        const { data: invoice, error: insertError } = await supabase
            .from('invoices')
            .insert({
                office_id: officeId,
                payment_id: paymentId,
                invoice_number: invoiceNumber,
                invoice_xml: signedXml,
                invoice_hash: invoiceHash,
                qr_code_base64: qrCode,
                zatca_status: 'pending'
            })
            .select()
            .single();

        if (insertError) {
            throw new BadRequestException(`Failed to store invoice: ${insertError.message}`);
        }

        return invoice;
    }

    /**
     * Report invoice to ZATCA
     */
    async reportInvoiceToZATCA(officeId: string, invoiceId: string): Promise<any> {
        const supabase = this.supabase.getClient();

        const { data: invoice, error } = await supabase
            .from('invoices')
            .select('*')
            .eq('id', invoiceId)
            .eq('office_id', officeId)
            .single();

        if (error || !invoice) {
            throw new NotFoundException('Invoice not found');
        }

        if (invoice.zatca_status === 'reported') {
            throw new BadRequestException('Invoice already reported to ZATCA');
        }

        try {
            const result = await this.zatcaService.reportInvoiceToZATCA(
                invoice.invoice_xml,
                invoice.invoice_hash
            );

            // Update invoice status
            await supabase
                .from('invoices')
                .update({
                    zatca_invoice_id: result.zatcaInvoiceId,
                    zatca_status: result.zatcaStatus || 'reported',
                    reported_at: result.reportedAt
                })
                .eq('id', invoiceId);

            return result;
        } catch (error) {
            // Store error
            await supabase
                .from('invoices')
                .update({
                    zatca_status: 'failed',
                    zatca_error_message: error.message
                })
                .eq('id', invoiceId);

            throw error;
        }
    }

    /**
     * Get invoice by ID
     */
    async getInvoice(officeId: string, invoiceId: string): Promise<any> {
        const { data, error } = await this.supabase.getClient()
            .from('invoices')
            .select('*, payment:rental_payments(*)')
            .eq('id', invoiceId)
            .eq('office_id', officeId)
            .single();

        if (error || !data) {
            throw new NotFoundException('Invoice not found');
        }

        return data;
    }

    /**
     * List invoices
     */
    async listInvoices(officeId: string, filters: any = {}): Promise<any> {
        let query = this.supabase.getClient()
            .from('invoices')
            .select('*, payment:rental_payments(*)', { count: 'exact' })
            .eq('office_id', officeId);

        if (filters.status) {
            query = query.eq('zatca_status', filters.status);
        }

        if (filters.payment_id) {
            query = query.eq('payment_id', filters.payment_id);
        }

        const { data, error, count } = await query
            .order('created_at', { ascending: false })
            .range(0, 49);

        if (error) throw error;

        return { data: data || [], total: count || 0 };
    }

    /**
     * Generate unique invoice number
     */
    private async generateInvoiceNumber(officeId: string): Promise<string> {
        const year = new Date().getFullYear();
        const prefix = `INV-${year}-`;

        const { data: last } = await this.supabase.getClient()
            .from('invoices')
            .select('invoice_number')
            .eq('office_id', officeId)
            .like('invoice_number', `${prefix}%`)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

        let seq = 1;
        if (last) {
            const match = last.invoice_number.match(/(\d+)$/);
            if (match) seq = Number(match[1]) + 1;
        }

        return `${prefix}${String(seq).padStart(5, '0')}`;
    }
}
