import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { SupabaseService } from '../supabase/supabase.service';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
    console.log('🚀 Starting Schema Application...');

    const app = await NestFactory.createApplicationContext(AppModule);
    const supabaseService = app.get(SupabaseService);
    const client = supabaseService.getClient();

    const sqlPath = path.join(__dirname, '../database/manual_execution_package.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');

    // Split by semicolon to run statements individually? 
    // Supabase/Postgres driver might support multi-statement. 
    // Let's try attempting to run the whole block or split it.
    // The RPC 'exec_sql' usually isn't enabled by default. 
    // We have to use a direct connection or standard query.
    // Since we are using supabase-js client which uses PostgREST, we can't run raw SQL unless we have a specific function for it.

    // WAIT. The SupabaseService usually just wraps the client.
    // If the user's project allows it, we can hit the SQL editor API? No.

    console.log('❌ Cannot run Raw SQL via Supabase Client (PostgREST limit).');
    console.log('⚠️ Please run "manual_execution_package.sql" in your Supabase Dashboard SQL Editor.');

    // Alternative: Check if we can use a library if we had connection string.
    // But we only have env vars.

    await app.close();
}

bootstrap();
