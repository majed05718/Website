import { Controller, Get, Post, Body, Patch, Param, UseGuards, Request, Query } from '@nestjs/common';
import { ContractsService } from './contracts.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('contracts')
@UseGuards(RolesGuard)
export class ContractsController {
    constructor(private readonly contractsService: ContractsService) { }

    @Post()
    @Roles('owner', 'manager')
    create(@Request() req, @Body() createContractDto: CreateContractDto) {
        const officeId = req.user.office_id;
        const officeCode = req.user.office_code || 'DEF'; // Fallback if not in token
        const userId = req.user.user_id;
        return this.contractsService.create(officeId, officeCode, userId, createContractDto);
    }

    @Get()
    @Roles('owner', 'manager', 'accountant')
    findAll(@Request() req, @Query() query) {
        return this.contractsService.findAll(req.user.office_id, query);
    }

    @Get(':id')
    @Roles('owner', 'manager', 'accountant')
    findOne(@Request() req, @Param('id') id: string) {
        return this.contractsService.findOne(req.user.office_id, id);
    }

    @Patch(':id')
    @Roles('owner', 'manager')
    update(@Request() req, @Param('id') id: string, @Body() updateContractDto: UpdateContractDto) {
        return this.contractsService.update(req.user.office_id, id, updateContractDto);
    }
}
