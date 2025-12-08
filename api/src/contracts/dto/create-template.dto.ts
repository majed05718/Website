
import { IsString, IsEnum, IsBoolean, IsOptional, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTemplateDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ enum: ['residential', 'commercial', 'management'] })
    @IsEnum(['residential', 'commercial', 'management'])
    type: 'residential' | 'commercial' | 'management';

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    content: string;

    @ApiProperty()
    @IsBoolean()
    @IsOptional()
    is_active?: boolean;

    @ApiProperty()
    @IsBoolean()
    @IsOptional()
    is_default?: boolean;
}
