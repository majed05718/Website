import { PartialType } from '@nestjs/swagger';
import { CreateContractDto } from './create-contract.dto';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdateContractDto extends PartialType(CreateContractDto) {
    @IsEnum(['active', 'expired', 'terminated', 'cancelled'])
    @IsOptional()
    status?: string;

    @IsString()
    @IsOptional()
    termination_reason?: string;
}
