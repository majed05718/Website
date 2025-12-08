import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    Req,
    UseGuards,
    UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PermissionsService } from './permissions.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import {
    CreateRoleDto,
    UpdateRoleDto,
    AssignRoleDto,
    AssignPropertiesDto,
} from './dto/permissions.dto';

@ApiTags('Permissions')
@ApiBearerAuth()
@Controller('permissions')
@UseGuards(RolesGuard)
export class PermissionsController {
    constructor(private readonly permissionsService: PermissionsService) { }

    /**
     * Get all system roles
     */
    @Get('system-roles')
    @ApiOperation({ summary: 'Get all system roles' })
    @Roles('system_admin', 'office_admin')
    async getSystemRoles() {
        const roles = await this.permissionsService.getSystemRoles();
        return { success: true, roles };
    }

    /**
     * Get custom roles for office
     */
    @Get('custom-roles')
    @ApiOperation({ summary: 'Get custom roles for office' })
    @Roles('system_admin', 'office_admin')
    async getCustomRoles(@Req() req: any) {
        const officeId = req?.user?.office_id || req?.user?.officeId;
        const userRole = req?.user?.role;

        // system_admin can see all custom roles
        if (userRole === 'system_admin') {
            const roles = await this.permissionsService.getCustomRoles(null);
            return { success: true, roles };
        }

        if (!officeId) throw new UnauthorizedException('Office ID required');

        const roles = await this.permissionsService.getCustomRoles(officeId);
        return { success: true, roles };
    }

    /**
     * Get role permissions
     */
    @Get('roles/:roleId/:roleType')
    @ApiOperation({ summary: 'Get role permissions' })
    @Roles('system_admin', 'office_admin')
    async getRolePermissions(
        @Param('roleId') roleId: string,
        @Param('roleType') roleType: 'system' | 'custom'
    ) {
        const permissions = await this.permissionsService.getRolePermissions(roleId, roleType);
        return { success: true, permissions };
    }

    /**
     * Create custom role
     */
    @Post('roles')
    @ApiOperation({ summary: 'Create custom role' })
    @Roles('system_admin', 'office_admin')
    async createRole(@Req() req: any, @Body() dto: CreateRoleDto) {
        const officeId = req?.user?.office_id;
        const createdBy = req?.user?.phone_number;

        if (!officeId) throw new UnauthorizedException('Office ID required');

        const role = await this.permissionsService.createCustomRole(officeId, createdBy, dto);
        return { success: true, role };
    }

    /**
     * Update custom role
     */
    @Patch('roles/:id')
    @ApiOperation({ summary: 'Update custom role' })
    @Roles('system_admin', 'office_admin')
    async updateRole(
        @Req() req: any,
        @Param('id') id: string,
        @Body() dto: UpdateRoleDto
    ) {
        const officeId = req?.user?.office_id;
        const updatedBy = req?.user?.phone_number;

        if (!officeId) throw new UnauthorizedException('Office ID required');

        const role = await this.permissionsService.updateCustomRole(id, officeId, updatedBy, dto);
        return { success: true, role };
    }

    /**
     * Delete custom role
     */
    @Delete('roles/:id')
    @ApiOperation({ summary: 'Delete custom role' })
    @Roles('system_admin', 'office_admin')
    async deleteRole(@Req() req: any, @Param('id') id: string) {
        const officeId = req?.user?.office_id;
        const deletedBy = req?.user?.phone_number;

        if (!officeId) throw new UnauthorizedException('Office ID required');

        const result = await this.permissionsService.deleteCustomRole(id, officeId, deletedBy);
        return result;
    }

    /**
     * Assign role to user
     */
    @Post('assign-role')
    @ApiOperation({ summary: 'Assign role to user' })
    @Roles('system_admin', 'office_admin')
    async assignRole(@Req() req: any, @Body() dto: AssignRoleDto) {
        const assignedBy = req?.user?.phone_number;

        const assignment = await this.permissionsService.assignRoleToUser(
            dto.userPhone,
            dto.roleId,
            dto.roleType,
            assignedBy
        );

        return { success: true, assignment };
    }

    /**
     * Assign properties to user
     */
    @Post('assign-properties')
    @ApiOperation({ summary: 'Assign properties to user' })
    @Roles('system_admin', 'office_admin', 'manager')
    async assignProperties(@Req() req: any, @Body() dto: AssignPropertiesDto) {
        const assignedBy = req?.user?.phone_number;

        const result = await this.permissionsService.assignPropertiesToUser(
            dto.userPhone,
            dto.propertyIds,
            assignedBy
        );

        return result;
    }

    /**
     * Get user's assigned properties
     */
    @Get('users/:phone/properties')
    @ApiOperation({ summary: 'Get user assigned properties' })
    @Roles('system_admin', 'office_admin', 'manager')
    async getUserProperties(@Param('phone') phone: string) {
        const properties = await this.permissionsService.getUserProperties(phone);
        return { success: true, properties };
    }

    /**
     * Get user's current role
     */
    @Get('users/:phone/role')
    @ApiOperation({ summary: 'Get user role assignment' })
    @Roles('system_admin', 'office_admin', 'manager')
    async getUserRole(@Param('phone') phone: string) {
        const role = await this.permissionsService.getUserRole(phone);
        return { success: true, role };
    }
}
