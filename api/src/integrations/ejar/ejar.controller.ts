import { Controller, Post, Param, UseGuards } from '@nestjs/common';
import { EjarService } from './ejar.service';
import { RolesGuard } from '../../auth/roles.guard';
import { Roles } from '../../auth/roles.decorator';

@Controller('ejar')
@UseGuards(RolesGuard)
export class EjarController {
    constructor(private readonly ejarService: EjarService) { }

    @Post('contracts/:id/register')
    @Roles('owner', 'manager')
    register(@Param('id') id: string) {
        return this.ejarService.registerContract(id, {});
    }
}
