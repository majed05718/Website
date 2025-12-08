import { Controller, Get, Post, Body, Patch, Param, UseGuards, Request, Query, Put, Delete, Req } from '@nestjs/common';
import { ContractsService } from './contracts.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';
import { CreateTemplateDto } from './dto/create-template.dto';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { ApiOperation } from '@nestjs/swagger';

@Controller('contracts')
@UseGuards(RolesGuard)
export class ContractsController {
    constructor(private readonly contractsService: ContractsService) { }

    @Post('templates')
    @ApiOperation({ summary: 'Create a new contract template' })
    @Roles('office_admin', 'manager')
    async createTemplate(@Req() req: any, @Body() dto: CreateTemplateDto) {
        const officeId = req?.user?.office_id;
        const userId = req?.user?.id;
        return this.contractsService.createTemplate(officeId, userId, dto);
    }

    @Get('templates')
    @ApiOperation({ summary: 'List all contract templates' })
    @Roles('office_admin', 'manager', 'accountant')
    async listTemplates(@Req() req: any) {
        const officeId = req?.user?.office_id;
        return this.contractsService.getTemplates(officeId);
    }

    @Get('templates/:id')
    @ApiOperation({ summary: 'Get a specific template' })
    @Roles('office_admin', 'manager', 'accountant')
    async getTemplate(@Req() req: any, @Param('id') id: string) {
        const officeId = req?.user?.office_id;
        return this.contractsService.getTemplate(officeId, id);
    }

    @Put('templates/:id')
    @ApiOperation({ summary: 'Update a contract template' })
    @Roles('office_admin', 'manager')
    async updateTemplate(@Req() req: any, @Param('id') id: string, @Body() dto: CreateTemplateDto) {
        const officeId = req?.user?.office_id;
        return this.contractsService.updateTemplate(officeId, id, dto);
    }

    @Delete('templates/:id')
    @ApiOperation({ summary: 'Delete a contract template' })
    @Roles('office_admin', 'manager')
    async deleteTemplate(@Req() req: any, @Param('id') id: string) {
        const officeId = req?.user?.office_id;
        return this.contractsService.deleteTemplate(officeId, id);
    }

    @Post('preview-template/:id')
    @ApiOperation({ summary: 'Preview template with sample data' })
    @Roles('office_admin', 'manager')
    async previewTemplate(@Param('id') id: string, @Body() sampleData: any) {
        return {
            content: await this.contractsService.generateContentFromTemplate(id, sampleData)
        };
    }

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
