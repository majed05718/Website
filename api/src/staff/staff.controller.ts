import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { StaffService } from './staff.service';
import { CreateStaffDto } from './dto/create-staff.dto';
import { UpdateStaffDto } from './dto/update-staff.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Staff')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Controller('staff')
export class StaffController {
    constructor(private readonly staffService: StaffService) { }

    @Get()
    @Roles('system_admin', 'manager', 'office_admin')
    findAll(@Req() req: any) {
        const userRole = req.user.role;
        const officeId = req.user.office_id;

        // system_admin can see all users
        if (userRole === 'system_admin') {
            return this.staffService.findAll(null);
        }

        // Others see only their office
        return this.staffService.findAll(officeId);
    }

    @Get(':id')
    @Roles('system_admin', 'manager', 'office_admin')
    findOne(@Param('id') id: string, @Req() req: any) {
        const officeId = req.user.office_id;
        return this.staffService.findOne(id, officeId);
    }

    @Post()
    @Roles('system_admin', 'manager', 'office_admin')
    create(@Body() createStaffDto: CreateStaffDto, @Req() req: any) {
        const officeId = req.user.office_id;
        return this.staffService.create(officeId, createStaffDto);
    }

    @Patch(':id')
    @Roles('system_admin', 'manager', 'office_admin')
    update(@Param('id') id: string, @Body() updateStaffDto: UpdateStaffDto, @Req() req: any) {
        const officeId = req.user.office_id;
        return this.staffService.update(id, officeId, updateStaffDto);
    }

    @Delete(':id')
    @Roles('system_admin', 'manager', 'office_admin')
    remove(@Param('id') id: string, @Req() req: any) {
        const officeId = req.user.office_id;
        return this.staffService.remove(id, officeId);
    }
}
