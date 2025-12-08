import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { create } from 'xmlbuilder2';
import * as crypto from 'crypto';
import * as forge from 'node-forge';
import axios from 'axios';

export interface InvoiceData {
    invoiceId: string;
    issueDate: string;
    sellerName: string;
    sellerVatNumber: string;
    sellerCRNumber: string;
    buyerName: string;
    buyerNationalId: string;
    totalAmount: number;
    vatAmount: number;
    lineItems: {
        description: string;
        quantity: number;
        unitPrice: number;
        vatRate: number;
    }[];
}

@Injectable()
export class ZatcaService {
    constructor(private readonly configService: ConfigService) { }

    /**
     * Generate ZATCA Phase 2 compliant XML invoice (UBL 2.1)
     */
    generateInvoiceXML(invoiceData: InvoiceData): string {
        const totalWithoutVat = invoiceData.totalAmount - invoiceData.vatAmount;

        const xml = create({ version: '1.0', encoding: 'UTF-8' })
            .ele('Invoice', {
                'xmlns': 'urn:oasis:names:specification:ubl:schema:xsd:Invoice-2',
                'xmlns:cac': 'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2',
                'xmlns:cbc': 'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2'
            })
            .ele('cbc:ID').txt(invoiceData.invoiceId).up()
            .ele('cbc:IssueDate').txt(invoiceData.issueDate).up()
            .ele('cbc:IssueTime').txt(new Date().toTimeString().split(' ')[0]).up()
            .ele('cbc:InvoiceTypeCode', { name: 'Tax Invoice' }).txt('388').up()
            .ele('cbc:DocumentCurrencyCode').txt('SAR').up()
            .ele('cbc:TaxCurrencyCode').txt('SAR').up()

            // Supplier (Seller)
            .ele('cac:AccountingSupplierParty')
            .ele('cac:Party')
            .ele('cac:PartyIdentification')
            .ele('cbc:ID', { schemeID: 'CRN' }).txt(invoiceData.sellerCRNumber).up()
            .up()
            .ele('cac:PartyTaxScheme')
            .ele('cbc:CompanyID').txt(invoiceData.sellerVatNumber).up()
            .up()
            .ele('cac:PartyLegalEntity')
            .ele('cbc:RegistrationName').txt(invoiceData.sellerName).up()
            .up()
            .up()
            .up()

            // Customer (Buyer)
            .ele('cac:AccountingCustomerParty')
            .ele('cac:Party')
            .ele('cac:PartyIdentification')
            .ele('cbc:ID', { schemeID: 'NAT' }).txt(invoiceData.buyerNationalId).up()
            .up()
            .ele('cac:PartyLegalEntity')
            .ele('cbc:RegistrationName').txt(invoiceData.buyerName).up()
            .up()
            .up()
            .up()

            // Tax Total
            .ele('cac:TaxTotal')
            .ele('cbc:TaxAmount', { currencyID: 'SAR' }).txt(invoiceData.vatAmount.toFixed(2)).up()
            .ele('cac:TaxSubtotal')
            .ele('cbc:TaxableAmount', { currencyID: 'SAR' }).txt(totalWithoutVat.toFixed(2)).up()
            .ele('cbc:TaxAmount', { currencyID: 'SAR' }).txt(invoiceData.vatAmount.toFixed(2)).up()
            .ele('cac:TaxCategory')
            .ele('cbc:ID').txt('S').up()
            .ele('cbc:Percent').txt('15').up()
            .ele('cac:TaxScheme')
            .ele('cbc:ID').txt('VAT').up()
            .up()
            .up()
            .up()
            .up()

            // Legal Monetary Total
            .ele('cac:LegalMonetaryTotal')
            .ele('cbc:TaxExclusiveAmount', { currencyID: 'SAR' }).txt(totalWithoutVat.toFixed(2)).up()
            .ele('cbc:TaxInclusiveAmount', { currencyID: 'SAR' }).txt(invoiceData.totalAmount.toFixed(2)).up()
            .ele('cbc:PayableAmount', { currencyID: 'SAR' }).txt(invoiceData.totalAmount.toFixed(2)).up()
            .up();

        // Invoice Lines
        invoiceData.lineItems.forEach((item, index) => {
            const lineTotal = item.quantity * item.unitPrice;
            xml.ele('cac:InvoiceLine')
                .ele('cbc:ID').txt((index + 1).toString()).up()
                .ele('cbc:InvoicedQuantity', { unitCode: 'MON' }).txt(item.quantity.toString()).up()
                .ele('cbc:LineExtensionAmount', { currencyID: 'SAR' }).txt(lineTotal.toFixed(2)).up()
                .ele('cac:Item')
                .ele('cbc:Description').txt(item.description).up()
                .up()
                .ele('cac:Price')
                .ele('cbc:PriceAmount', { currencyID: 'SAR' }).txt(item.unitPrice.toFixed(2)).up()
                .up()
                .up();
        });

        return xml.up().end({ prettyPrint: true });
    }

    /**
     * Generate SHA-256 hash of invoice XML
     */
    generateInvoiceHash(invoiceXml: string): string {
        return crypto.createHash('sha256').update(invoiceXml).digest('hex');
    }

    /**
     * Generate ZATCA-compliant QR Code (Phase 2: 6 fields with hash)
     */
    generateQrCodeWithHash(
        sellerName: string,
        vatNumber: string,
        timestamp: string,
        total: string,
        vatTotal: string,
        invoiceHash: string
    ): string {
        const tlv1 = this.toTlv(1, sellerName);
        const tlv2 = this.toTlv(2, vatNumber);
        const tlv3 = this.toTlv(3, timestamp);
        const tlv4 = this.toTlv(4, total);
        const tlv5 = this.toTlv(5, vatTotal);
        const tlv6 = this.toTlv(6, invoiceHash);

        const combined = Buffer.concat([tlv1, tlv2, tlv3, tlv4, tlv5, tlv6]);
        return combined.toString('base64');
    }

    /**
     * Legacy QR generation (Phase 1 - 5 fields)
     */
    generateQrCode(
        sellerName: string,
        vatNumber: string,
        timestamp: string,
        total: string,
        vatTotal: string
    ): string {
        const tlv1 = this.toTlv(1, sellerName);
        const tlv2 = this.toTlv(2, vatNumber);
        const tlv3 = this.toTlv(3, timestamp);
        const tlv4 = this.toTlv(4, total);
        const tlv5 = this.toTlv(5, vatTotal);

        const combined = Buffer.concat([tlv1, tlv2, tlv3, tlv4, tlv5]);
        return combined.toString('base64');
    }

    /**
     * Sign invoice XML using private key (ZATCA requirement)
     */
    async signInvoiceXML(invoiceXml: string): Promise<string> {
        try {
            const privateKeyPath = this.configService.get<string>('ZATCA_PRIVATE_KEY_PATH');
            const certPath = this.configService.get<string>('ZATCA_CERTIFICATE_PATH');

            if (!privateKeyPath || !certPath) {
                throw new Error('ZATCA certificate paths not configured');
            }

            // Load private key and certificate
            const fs = require('fs');
            const privateKeyPem = fs.readFileSync(privateKeyPath, 'utf8');
            const certPem = fs.readFileSync(certPath, 'utf8');

            const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
            const cert = forge.pki.certificateFromPem(certPem);

            // Create signature
            const md = forge.md.sha256.create();
            md.update(invoiceXml, 'utf8');
            const signature = privateKey.sign(md);
            const signatureBase64 = forge.util.encode64(signature);

            // Return XML with embedded signature
            return invoiceXml.replace(
                '</Invoice>',
                `<cac:Signature><cbc:SignatureValue>${signatureBase64}</cbc:SignatureValue></cac:Signature></Invoice>`
            );
        } catch (error) {
            throw new HttpException(
                `Failed to sign invoice: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    /**
     * Report signed invoice to ZATCA API
     */
    async reportInvoiceToZATCA(invoiceXml: string, invoiceHash: string): Promise<any> {
        const apiUrl = this.configService.get<string>('ZATCA_API_URL');
        const apiKey = this.configService.get<string>('ZATCA_API_KEY');

        if (!apiUrl || !apiKey) {
            return {
                success: false,
                message: 'ZATCA API credentials not configured. Running in offline mode.',
                zatcaStatus: 'not_configured'
            };
        }

        try {
            const response = await axios.post(
                `${apiUrl}/invoices/reporting`,
                {
                    invoiceXml,
                    invoiceHash
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${apiKey}`,
                        'Accept-Version': 'V2'
                    },
                    timeout: 10000
                }
            );

            return {
                success: true,
                zatcaInvoiceId: response.data.invoice_id,
                zatcaStatus: response.data.status,
                reportedAt: new Date().toISOString()
            };
        } catch (error) {
            if (axios.isAxiosError(error)) {
                throw new HttpException(
                    `ZATCA API Error: ${error.response?.data?.message || error.message}`,
                    error.response?.status || HttpStatus.BAD_GATEWAY
                );
            }
            throw error;
        }
    }

    /**
     * TLV encoding helper
     */
    private toTlv(tag: number, value: string): Buffer {
        const valBuffer = Buffer.from(value, 'utf8');
        const tagBuffer = Buffer.from([tag]);
        const lenBuffer = Buffer.from([valBuffer.length]);
        return Buffer.concat([tagBuffer, lenBuffer, valBuffer]);
    }
}
