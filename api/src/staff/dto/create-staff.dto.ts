import { IsString, IsEmail, IsNotEmpty, IsOptional, IsEnum, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum StaffRole {
    MANAGER = 'manager',
    ACCOUNTANT = 'accountant',
    STAFF = 'staff',
}

export class CreateStaffDto {
    @ApiProperty({ description: 'Full name of the staff member' })
    @IsString()
    @IsNotEmpty()
    full_name: string;

    @ApiProperty({ description: 'Phone number (used for login)' })
    @IsString()
    @IsNotEmpty()
    phone_number: string;

    @ApiPropertyOptional({ description: 'Email address' })
    @IsEmail()
    @IsOptional()
    email?: string;

    @ApiProperty({ enum: StaffRole, default: StaffRole.STAFF })
    @IsEnum(StaffRole)
    role: StaffRole;

    @ApiPropertyOptional({ description: 'JSON permissions object' })
    @IsObject()
    @IsOptional()
    permissions?: any;

    @ApiProperty({ description: 'Password for the new user' })
    @IsString()
    @IsNotEmpty()
    password: string;
}
