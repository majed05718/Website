
import { Module } from '@nestjs/common';
import { TenantPortalController } from './tenant-portal.controller';
import { SupabaseModule } from '../supabase/supabase.module';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MaintenanceModule } from '../maintenance/maintenance.module';
import { PaymentsModule } from '../payments/payments.module';

@Module({
    imports: [
        SupabaseModule,
        MaintenanceModule,
        PaymentsModule,
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: async (configService: ConfigService) => ({
                secret: configService.get<string>('app.jwt.secret'),
                signOptions: { expiresIn: '1d' },
            }),
        }),
    ],
    controllers: [TenantPortalController],
})
export class TenantPortalModule { }
