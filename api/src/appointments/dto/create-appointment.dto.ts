import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEnum, IsUUID, ValidateIf } from 'class-validator';

export class CreateAppointmentDtoNew {
  @ApiProperty() @IsString() @IsNotEmpty() title: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiProperty() @IsEnum(['viewing', 'meeting', 'contract_signing', 'handover', 'inspection', 'other']) type: string;
  @ApiProperty() @IsString() @IsNotEmpty() date: string;
  @ApiProperty() @IsString() @IsNotEmpty() startTime: string;
  @ApiProperty() @IsString() @IsNotEmpty() endTime: string;
  @ApiPropertyOptional() @ValidateIf((o) => o.propertyId !== '' && o.propertyId !== null && o.propertyId !== undefined) @IsUUID() propertyId?: string;
  @ApiPropertyOptional() @ValidateIf((o) => o.customerId !== '' && o.customerId !== null && o.customerId !== undefined) @IsUUID() customerId?: string;
  @ApiPropertyOptional() @ValidateIf((o) => o.assignedStaffId !== '' && o.assignedStaffId !== null && o.assignedStaffId !== undefined) @IsUUID() assignedStaffId?: string;

  @ApiPropertyOptional() @IsOptional() @IsString() location?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() meetingLink?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
}
