import { IsUUID, IsEnum, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LinkContractDto {
    @ApiProperty({ example: 'uuid-contract-id', description: 'معرف العقد' })
    @IsUUID()
    contract_id: string;

    @ApiProperty({
        enum: ['tenant', 'landlord', 'buyer', 'seller', 'agent'],
        example: 'tenant',
        description: 'دور العميل في العقد'
    })
    @IsEnum(['tenant', 'landlord', 'buyer', 'seller', 'agent'])
    role: string;

    @ApiPropertyOptional({ example: '2025-10-20T10:00:00Z', description: 'تاريخ البداية' })
    @IsDateString()
    @IsOptional()
    start_date?: string;

    @ApiPropertyOptional({ example: '2025-11-20T10:00:00Z', description: 'تاريخ النهاية' })
    @IsDateString()
    @IsOptional()
    end_date?: string;
}
