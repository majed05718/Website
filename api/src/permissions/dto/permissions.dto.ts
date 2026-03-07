import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsArray, IsEnum, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class PermissionDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    module: string;

    @ApiPropertyOptional()
    @IsEnum(['all', 'team', 'own', 'assigned', 'none'])
    @IsOptional()
    canView?: string;

    @ApiPropertyOptional()
    @IsEnum(['all', 'team', 'own', 'assigned', 'none'])
    @IsOptional()
    canEdit?: string;

    @ApiPropertyOptional()
    @IsEnum(['all', 'team', 'own', 'assigned', 'none'])
    @IsOptional()
    canDelete?: string;

    @ApiPropertyOptional()
    @IsOptional()
    fieldGroups?: {
        financial?: boolean;
        contact?: boolean;
        sensitive?: boolean;
    };
}

export class CreateRoleDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    displayNameAr: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    displayNameEn?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional()
    @IsUUID()
    @IsOptional()
    basedOnRole?: string;

    @ApiProperty({ type: [PermissionDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => PermissionDto)
    permissions: PermissionDto[];
}

export class UpdateRoleDto {
    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    displayNameAr?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    displayNameEn?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional({ type: [PermissionDto] })
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => PermissionDto)
    permissions?: PermissionDto[];
}

export class AssignRoleDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    userPhone: string;

    @ApiProperty()
    @IsUUID()
    @IsNotEmpty()
    roleId: string;

    @ApiProperty()
    @IsEnum(['system', 'custom'])
    @IsNotEmpty()
    roleType: 'system' | 'custom';
}

export class AssignPropertiesDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    userPhone: string;

    @ApiProperty({ type: [String] })
    @IsArray()
    @IsUUID('4', { each: true })
    propertyIds: string[];
}
