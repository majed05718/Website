
import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { SupabaseModule } from './supabase/supabase.module';
import { EncryptionModule } from './common/services/encryption.module';
import { HealthModule } from './health/health.module';
import { PropertiesModule } from './properties/properties.module';
import { AuthModule } from './auth/auth.module';
import { PaymentsModule } from './payments/payments.module';
import { MaintenanceModule } from './maintenance/maintenance.module';
import { WhatsAppModule } from './whatsapp/whatsapp.module';
import { OnboardingModule } from './onboarding/onboarding.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { CustomersModule } from './customers/customers.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { ContractsModule } from './contracts/contracts.module';
import { InvoicesModule } from './invoices/invoices.module';
import { EjarModule } from './integrations/ejar/ejar.module';
import { ZatcaModule } from './integrations/zatca/zatca.module';
import { OfficesModule } from './offices/offices.module';
import { StaffModule } from './staff/staff.module';
import { PermissionsModule } from './permissions/permissions.module';
import { UserPreferencesModule } from './user-preferences/user-preferences.module';
import { FinancialsModule } from './financials/financials.module';
import { NotificationsModule } from './notifications/notifications.module';
import { FinanceModule } from './finance/finance.module';
import { TenantPortalModule } from './tenant-portal/tenant-portal.module';
import { RateLimitGuard } from './common/guards/rate-limit.guard';
import { ActivityLogInterceptor } from './common/interceptors/activity-log.interceptor';
import { TenantInterceptor } from './common/interceptors/tenant.interceptor';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import configuration from './config/configuration';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: [
        `.env.${process.env.NODE_ENV || 'development'}`,
        '.env',
      ],
      cache: true,
    }),
    // إعداد Throttler بثلاثة ملفات تعريف: افتراضي 1000، عام 100، مصدق 20 في الدقيقة
    ThrottlerModule.forRoot([
      { name: 'default', ttl: 60_000, limit: 1000 },
      {
        name: 'public',
        ttl: 60_000,
        limit: 100,
        skipIf: (ctx) => {
          try {
            const req: any = ctx.switchToHttp().getRequest();
            return Boolean(req?.user?.user_id);
          } catch (_) {
            return false;
          }
        },
      },
      {
        name: 'auth',
        ttl: 60_000,
        limit: 20,
        skipIf: (ctx) => {
          try {
            const req: any = ctx.switchToHttp().getRequest();
            return !Boolean(req?.user?.user_id);
          } catch (_) {
            return true;
          }
        },
      },
    ]),
    // استخدام Supabase بدلاً من TypeORM
    SupabaseModule,
    EncryptionModule,
    HealthModule,
    PropertiesModule,
    PaymentsModule,
    MaintenanceModule,
    WhatsAppModule,
    OnboardingModule,
    OfficesModule,
    StaffModule,
    PermissionsModule,
    UserPreferencesModule,
    FinancialsModule, // Added
    NotificationsModule,
    FinanceModule,
    AnalyticsModule,
    CustomersModule,
    CustomersModule,
    AppointmentsModule,
    ContractsModule,
    InvoicesModule,
    EjarModule,
    ZatcaModule,
    ZatcaModule,
    TenantPortalModule,
    AuthModule, // <-- ✅ يجب أن يكون AuthModule هنا
  ],
  providers: [
    { provide: APP_GUARD, useClass: RateLimitGuard },
    { provide: APP_INTERCEPTOR, useClass: ActivityLogInterceptor },
    { provide: APP_INTERCEPTOR, useClass: TenantInterceptor },
    { provide: APP_FILTER, useClass: GlobalExceptionFilter },
  ],
})

export class AppModule { }
