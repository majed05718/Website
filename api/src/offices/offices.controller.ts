import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { OfficesService } from './offices.service';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('Offices')
@Controller('offices')
export class OfficesController {
    constructor(private readonly officesService: OfficesService) { }

    @Public()
    @Get('public/:code')
    @ApiOperation({ summary: 'Get office details by code (Public)' })
    async getPublicOffice(@Param('code') code: string) {
        return this.officesService.findByCode(code);
    }
}
