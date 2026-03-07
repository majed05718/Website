import api from '../api';

export interface Staff {
    id: string;
    full_name: string;
    email: string;
    phone_number: string;
    role: 'manager' | 'accountant' | 'staff';
    status: 'active' | 'inactive';
    permissions: any;
    created_at: string;
}

export interface CreateStaffDto {
    full_name: string;
    phone_number: string;
    email?: string;
    role: Staff['role'];
    permissions?: any;
    password?: string;
}

export interface UpdateStaffDto extends Partial<CreateStaffDto> { }

export const getStaffList = async () => {
    const response = await api.get<Staff[]>('/staff');
    return response.data;
};

export const getStaff = async (id: string) => {
    const response = await api.get<Staff>(`/staff/${id}`);
    return response.data;
};

export const createStaff = async (data: CreateStaffDto) => {
    const response = await api.post<Staff>('/staff', data);
    return response.data;
};

export const updateStaff = async (id: string, data: UpdateStaffDto) => {
    const response = await api.patch<Staff>(`/staff/${id}`, data);
    return response.data;
};

export const deleteStaff = async (id: string) => {
    const response = await api.delete(`/staff/${id}`);
    return response.data;
};
