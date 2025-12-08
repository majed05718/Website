import { Module } from '@nestjs/common';
import { FinancialsController } from './financials.controller';
import { FinancialsService } from './financials.service';
import { SupabaseModule } from '../supabase/supabase.module';

@Module({
    imports: [SupabaseModule],
    controllers: [FinancialsController],
    providers: [FinancialsService],
    exports: [FinancialsService],
})
export class FinancialsModule { }
