import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class CreateContractDto {
    @IsUUID()
    @IsNotEmpty()
    property_id: string;

    @IsString()
    @IsNotEmpty()
    tenant_phone: string;

    @IsString()
    @IsNotEmpty()
    tenant_name: string;

    @IsString()
    @IsOptional()
    tenant_national_id?: string;

    @IsDateString()
    @IsNotEmpty()
    start_date: string;

    @IsDateString()
    @IsNotEmpty()
    end_date: string;

    @IsNumber()
    @Min(0)
    monthly_rent: number;

    @IsEnum(['monthly', 'quarterly', 'semi-annual', 'annual'])
    @IsOptional()
    payment_frequency?: string = 'monthly';

    @IsNumber()
    @Min(0)
    @IsOptional()
    deposit_amount?: number;

    @IsNumber()
    @Min(0)
    @IsOptional()
    office_commission_rate?: number;

    @IsString()
    @IsOptional()
    special_terms?: string;
}
