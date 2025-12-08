import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CreateStaffDto } from './dto/create-staff.dto';
import { UpdateStaffDto } from './dto/update-staff.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class StaffService {
    constructor(private readonly supabase: SupabaseService) { }

    async findAll(officeId?: string) {
        let query = this.supabase.getClient()
            .from('user_permissions')
            .select('*');

        if (officeId) {
            query = query.eq('office_id', officeId);
        }

        const { data, error } = await query;

        if (error) throw new BadRequestException(error.message);
        return data;
    }

    async findOne(id: string, officeId?: string) {
        let query = this.supabase.getClient()
            .from('user_permissions')
            .select('*')
            .eq('phone_number', id);

        if (officeId) {
            query = query.eq('office_id', officeId);
        }

        const { data, error } = await query.single();

        if (error) throw new NotFoundException('Staff member not found');
        return data;
    }

    async create(officeId: string, dto: CreateStaffDto) {
        // 1. Check if phone already exists
        const { data: existing } = await this.supabase.getClient()
            .from('user_permissions')
            .select('id')
            .eq('phone_number', dto.phone_number)
            .single();

        if (existing) throw new BadRequestException('User with this phone number already exists');

        // 2. Create Supabase Auth User (using admin API)
        const { data: authUser, error: authError } = await this.supabase.getClient().auth.admin.createUser({
            email: dto.email || `${dto.phone_number}@temp.com`, // Fallback email if not provided
            password: dto.password,
            email_confirm: true,
            user_metadata: {
                full_name: dto.full_name,
                phone_number: dto.phone_number,
            },
            app_metadata: {
                office_id: officeId,
                role: dto.role,
            }
        });

        if (authError) throw new BadRequestException(`Auth Error: ${authError.message}`);

        // 3. Create User Permission Record
        const salt = await bcrypt.genSalt();
        const passwordHash = await bcrypt.hash(dto.password, salt);

        const { data, error } = await this.supabase.getClient()
            .from('user_permissions')
            .insert({
                office_id: officeId,
                full_name: dto.full_name,
                phone_number: dto.phone_number,
                email: dto.email,
                role: dto.role,
                status: 'active',
                password_hash: passwordHash,
                permissions: dto.permissions || { all: false },
            })
            .select()
            .single();

        if (error) {
            // Rollback auth user if DB insert fails
            await this.supabase.getClient().auth.admin.deleteUser(authUser.user.id);
            throw new BadRequestException(error.message);
        }

        return data;
    }

    async update(id: string, officeId: string, dto: UpdateStaffDto) {
        // Verify ownership
        const staff = await this.findOne(id, officeId);

        const updates: any = { ...dto };
        delete updates.password; // Handle password change separately if needed

        let query = this.supabase.getClient()
            .from('user_permissions')
            .update(updates)
            .eq('phone_number', id);

        if (officeId) {
            query = query.eq('office_id', officeId);
        }

        const { data, error } = await query.select().single();

        if (error) throw new BadRequestException(error.message);
        return data;
    }

    async remove(id: string, officeId?: string) {
        const staff = await this.findOne(id, officeId);

        // Delete from Auth (if user_id exists in the record)
        // Note: user_id might not exist in user_permissions table

        // Delete from DB
        let query = this.supabase.getClient()
            .from('user_permissions')
            .delete()
            .eq('phone_number', id);

        if (officeId) {
            query = query.eq('office_id', officeId);
        }

        const { error } = await query;

        if (error) throw new BadRequestException(error.message);
        return { success: true };
    }
}
