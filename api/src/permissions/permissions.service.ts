import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class PermissionsService {
    constructor(private readonly supabase: SupabaseService) { }

    /**
     * Get all system roles
     */
    async getSystemRoles() {
        const { data, error } = await this.supabase
            .getClient()
            .from('system_roles')
            .select('*')
            .order('name');

        if (error) throw new BadRequestException(error.message);
        return data;
    }

    /**
     * Get all custom roles for an office
     * If officeId is null, return all custom roles (for system_admin)
     */
    async getCustomRoles(officeId: string | null) {
        let query = this.supabase
            .getClient()
            .from('custom_roles')
            .select('*');

        if (officeId) {
            query = query.eq('office_id', officeId);
        }

        const { data, error } = await query.order('name');

        if (error) throw new BadRequestException(error.message);
        return data;
    }

    /**
     * Get role permissions
     */
    async getRolePermissions(roleId: string, roleType: 'system' | 'custom') {
        const { data, error } = await this.supabase
            .getClient()
            .from('role_permissions')
            .select('*')
            .eq('role_id', roleId)
            .eq('role_type', roleType);

        if (error) throw new BadRequestException(error.message);
        return data;
    }

    /**
     * Create custom role
     */
    async createCustomRole(officeId: string, createdBy: string, dto: any) {
        const client = this.supabase.getClient();

        // Create role
        const { data: role, error: roleError } = await client
            .from('custom_roles')
            .insert({
                office_id: officeId,
                name: dto.name,
                display_name_ar: dto.displayNameAr,
                display_name_en: dto.displayNameEn,
                description: dto.description,
                based_on_role: dto.basedOnRole,
                created_by: createdBy,
            })
            .select()
            .single();

        if (roleError) throw new BadRequestException(roleError.message);

        // Create permissions
        if (dto.permissions && Array.isArray(dto.permissions)) {
            const permissionsToInsert = dto.permissions.map((perm: any) => ({
                role_id: role.id,
                role_type: 'custom',
                module: perm.module,
                can_view: perm.canView || 'none',
                can_edit: perm.canEdit || 'none',
                can_delete: perm.canDelete || 'none',
                field_groups: perm.fieldGroups || {},
            }));

            const { error: permError } = await client
                .from('role_permissions')
                .insert(permissionsToInsert);

            if (permError) {
                // Rollback: delete role
                await client.from('custom_roles').delete().eq('id', role.id);
                throw new BadRequestException(permError.message);
            }
        }

        // Audit log
        await this.logAction('role_created', 'custom_role', role.id, createdBy, {
            name: dto.name,
            office_id: officeId,
        });

        return role;
    }

    /**
     * Update custom role
     */
    async updateCustomRole(roleId: string, officeId: string, updatedBy: string, dto: any) {
        const client = this.supabase.getClient();

        // Check if role exists and belongs to office
        const { data: existing, error: checkError } = await client
            .from('custom_roles')
            .select('*')
            .eq('id', roleId)
            .eq('office_id', officeId)
            .single();

        if (checkError || !existing) {
            throw new NotFoundException('Role not found');
        }

        // Update role
        const { data: role, error: roleError } = await client
            .from('custom_roles')
            .update({
                name: dto.name,
                display_name_ar: dto.displayNameAr,
                display_name_en: dto.displayNameEn,
                description: dto.description,
                updated_at: new Date().toISOString(),
            })
            .eq('id', roleId)
            .select()
            .single();

        if (roleError) throw new BadRequestException(roleError.message);

        // Update permissions
        if (dto.permissions && Array.isArray(dto.permissions)) {
            // Delete old permissions
            await client
                .from('role_permissions')
                .delete()
                .eq('role_id', roleId)
                .eq('role_type', 'custom');

            // Insert new permissions
            const permissionsToInsert = dto.permissions.map((perm: any) => ({
                role_id: roleId,
                role_type: 'custom',
                module: perm.module,
                can_view: perm.canView || 'none',
                can_edit: perm.canEdit || 'none',
                can_delete: perm.canDelete || 'none',
                field_groups: perm.fieldGroups || {},
            }));

            const { error: permError } = await client
                .from('role_permissions')
                .insert(permissionsToInsert);

            if (permError) throw new BadRequestException(permError.message);
        }

        // Audit log
        await this.logAction('role_updated', 'custom_role', roleId, updatedBy, {
            changes: dto,
        });

        return role;
    }

    /**
     * Delete custom role
     */
    async deleteCustomRole(roleId: string, officeId: string, deletedBy: string) {
        const client = this.supabase.getClient();

        // Check if role exists and belongs to office
        const { data: existing, error: checkError } = await client
            .from('custom_roles')
            .select('*')
            .eq('id', roleId)
            .eq('office_id', officeId)
            .single();

        if (checkError || !existing) {
            throw new NotFoundException('Role not found');
        }

        // Check if role is assigned to any users
        const { data: assignments, error: assignError } = await client
            .from('user_role_assignments')
            .select('user_phone')
            .eq('role_id', roleId)
            .eq('role_type', 'custom');

        if (assignError) throw new BadRequestException(assignError.message);

        if (assignments && assignments.length > 0) {
            throw new BadRequestException(
                `Cannot delete role. It is assigned to ${assignments.length} user(s)`
            );
        }

        // Delete permissions first
        await client
            .from('role_permissions')
            .delete()
            .eq('role_id', roleId)
            .eq('role_type', 'custom');

        // Delete role
        const { error: deleteError } = await client
            .from('custom_roles')
            .delete()
            .eq('id', roleId);

        if (deleteError) throw new BadRequestException(deleteError.message);

        // Audit log
        await this.logAction('role_deleted', 'custom_role', roleId, deletedBy, {
            role_name: existing.name,
        });

        return { success: true };
    }

    /**
     * Assign role to user
     */
    async assignRoleToUser(
        userPhone: string,
        roleId: string,
        roleType: 'system' | 'custom',
        assignedBy: string
    ) {
        const { data, error } = await this.supabase
            .getClient()
            .from('user_role_assignments')
            .upsert({
                user_phone: userPhone,
                role_id: roleId,
                role_type: roleType,
                assigned_by: assignedBy,
                assigned_at: new Date().toISOString(),
            })
            .select()
            .single();

        if (error) throw new BadRequestException(error.message);

        // Audit log
        await this.logAction('role_assigned', 'user_assignment', null, assignedBy, {
            user_phone: userPhone,
            role_id: roleId,
            role_type: roleType,
        });

        return data;
    }

    /**
     * Assign properties to user
     */
    async assignPropertiesToUser(
        userPhone: string,
        propertyIds: string[],
        assignedBy: string
    ) {
        const client = this.supabase.getClient();

        // Delete old assignments
        await client
            .from('user_property_assignments')
            .delete()
            .eq('user_phone', userPhone);

        // Insert new assignments
        if (propertyIds && propertyIds.length > 0) {
            const assignments = propertyIds.map((propId) => ({
                user_phone: userPhone,
                property_id: propId,
                assigned_by: assignedBy,
            }));

            const { error } = await client
                .from('user_property_assignments')
                .insert(assignments);

            if (error) throw new BadRequestException(error.message);
        }

        // Audit log
        await this.logAction('properties_assigned', 'user_assignment', null, assignedBy, {
            user_phone: userPhone,
            property_ids: propertyIds,
        });

        return { success: true, count: propertyIds.length };
    }

    /**
     * Get user's assigned properties
     */
    async getUserProperties(userPhone: string) {
        const { data, error } = await this.supabase
            .getClient()
            .from('user_property_assignments')
            .select('property_id, properties(*)')
            .eq('user_phone', userPhone);

        if (error) throw new BadRequestException(error.message);
        return data;
    }

    /**
     * Get user's current role assignment
     */
    async getUserRole(userPhone: string) {
        const { data, error } = await this.supabase
            .getClient()
            .from('user_role_assignments')
            .select('*')
            .eq('user_phone', userPhone)
            .single();

        if (error && error.code !== 'PGRST116') {
            throw new BadRequestException(error.message);
        }

        return data;
    }

    /**
     * Log action to audit log
     */
    private async logAction(
        action: string,
        entityType: string,
        entityId: string | null,
        performedBy: string,
        details: any
    ) {
        await this.supabase.getClient().from('permission_audit_log').insert({
            action,
            entity_type: entityType,
            entity_id: entityId,
            performed_by: performedBy,
            details,
        });
    }
}
