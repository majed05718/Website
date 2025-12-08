
import { IsString, IsNotEmpty, IsNumber, IsDateString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateExpenseDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    category: string;

    @ApiProperty()
    @IsNumber()
    @IsNotEmpty()
    amount: number;

    @ApiProperty({ required: false, description: 'Link expense to a specific property' })
    @IsString()
    @IsOptional()
    property_id?: string;

    @ApiProperty({ required: false, description: 'Link expense to a specific unit' })
    @IsString()
    @IsOptional()
    unit_id?: string;

    @ApiProperty()
    @IsDateString()
    @IsNotEmpty()
    date: string;

    @ApiProperty()
    @IsString()
    @IsOptional()
    description?: string;

    @ApiProperty()
    @IsString()
    @IsOptional()
    reference_number?: string;

    @ApiProperty()
    @IsString()
    @IsOptional()
    payment_method?: string;
}
