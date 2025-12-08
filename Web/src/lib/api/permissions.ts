import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3031/api';

// Types
export interface Permission {
    module: string;
    canView: 'all' | 'team' | 'own' | 'assigned' | 'none';
    canEdit: 'all' | 'team' | 'own' | 'assigned' | 'none';
    canDelete: 'all' | 'team' | 'own' | 'assigned' | 'none';
    fieldGroups: {
        financial?: boolean;
        contact?: boolean;
        sensitive?: boolean;
    };
}

export interface SystemRole {
    id: string;
    name: string;
    display_name_ar: string;
    display_name_en: string;
    description: string;
    is_system: boolean;
    created_at: string;
}

export interface CustomRole {
    id: string;
    office_id: string;
    name: string;
    display_name_ar: string;
    display_name_en?: string;
    description?: string;
    based_on_role?: string;
    created_by: string;
    created_at: string;
    updated_at: string;
}

export interface RolePermission {
    id: string;
    role_id: string;
    role_type: 'system' | 'custom';
    module: string;
    can_view: string;
    can_edit: string;
    can_delete: string;
    field_groups: any;
}

export interface CreateRoleInput {
    name: string;
    displayNameAr: string;
    displayNameEn?: string;
    description?: string;
    basedOnRole?: string;
    permissions: Permission[];
}

export interface UpdateRoleInput {
    name?: string;
    displayNameAr?: string;
    displayNameEn?: string;
    description?: string;
    permissions?: Permission[];
}

export interface AssignRoleInput {
    userPhone: string;
    roleId: string;
    roleType: 'system' | 'custom';
}

export interface AssignPropertiesInput {
    userPhone: string;
    propertyIds: string[];
}

// API Client
class PermissionsAPI {
    private getHeaders() {
        const token = localStorage.getItem('access_token');
        return {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        };
    }

    /**
     * Get all system roles
     */
    async getSystemRoles(): Promise<SystemRole[]> {
        const response = await axios.get(`${API_URL}/permissions/system-roles`, {
            headers: this.getHeaders(),
        });
        return response.data.roles;
    }

    /**
     * Get custom roles for current office
     */
    async getCustomRoles(): Promise<CustomRole[]> {
        const response = await axios.get(`${API_URL}/permissions/custom-roles`, {
            headers: this.getHeaders(),
        });
        return response.data.roles;
    }

    /**
     * Get role permissions
     */
    async getRolePermissions(roleId: string, roleType: 'system' | 'custom'): Promise<RolePermission[]> {
        const response = await axios.get(
            `${API_URL}/permissions/roles/${roleId}/${roleType}`,
            { headers: this.getHeaders() }
        );
        return response.data.permissions;
    }

    /**
     * Create custom role
     */
    async createRole(input: CreateRoleInput): Promise<CustomRole> {
        const response = await axios.post(
            `${API_URL}/permissions/roles`,
            input,
            { headers: this.getHeaders() }
        );
        return response.data.role;
    }

    /**
     * Update custom role
     */
    async updateRole(roleId: string, input: UpdateRoleInput): Promise<CustomRole> {
        const response = await axios.patch(
            `${API_URL}/permissions/roles/${roleId}`,
            input,
            { headers: this.getHeaders() }
        );
        return response.data.role;
    }

    /**
     * Delete custom role
     */
    async deleteRole(roleId: string): Promise<void> {
        await axios.delete(`${API_URL}/permissions/roles/${roleId}`, {
            headers: this.getHeaders(),
        });
    }

    /**
     * Assign role to user
     */
    async assignRole(input: AssignRoleInput): Promise<any> {
        const response = await axios.post(
            `${API_URL}/permissions/assign-role`,
            input,
            { headers: this.getHeaders() }
        );
        return response.data.assignment;
    }

    /**
     * Assign properties to user
     */
    async assignProperties(input: AssignPropertiesInput): Promise<any> {
        const response = await axios.post(
            `${API_URL}/permissions/assign-properties`,
            input,
            { headers: this.getHeaders() }
        );
        return response.data;
    }

    /**
     * Get user's assigned properties
     */
    async getUserProperties(userPhone: string): Promise<any[]> {
        const response = await axios.get(
            `${API_URL}/permissions/users/${userPhone}/properties`,
            { headers: this.getHeaders() }
        );
        return response.data.properties;
    }

    /**
     * Get user's current role
     */
    async getUserRole(userPhone: string): Promise<any> {
        const response = await axios.get(
            `${API_URL}/permissions/users/${userPhone}/role`,
            { headers: this.getHeaders() }
        );
        return response.data.role;
    }
}

export const permissionsApi = new PermissionsAPI();
