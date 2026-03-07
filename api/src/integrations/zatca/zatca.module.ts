import { Module } from '@nestjs/common';
import { ZatcaService } from './zatca.service';
import { ZatcaController } from './zatca.controller';
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [ConfigModule],
    controllers: [ZatcaController],
    providers: [ZatcaService],
    exports: [ZatcaService],
})
export class ZatcaModule { }
