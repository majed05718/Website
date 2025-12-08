import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ZatcaService } from './zatca.service';
import { RolesGuard } from '../../auth/roles.guard';
import { Roles } from '../../auth/roles.decorator';

@Controller('zatca')
@UseGuards(RolesGuard)
export class ZatcaController {
    constructor(private readonly zatcaService: ZatcaService) { }

    @Post('qr')
    @Roles('owner', 'manager', 'accountant')
    generateQr(@Body() body: { seller: string; vat: string; time: string; total: string; vat_total: string }) {
        const qr = this.zatcaService.generateQrCode(body.seller, body.vat, body.time, body.total, body.vat_total);
        return { qr_code_base64: qr };
    }
}
