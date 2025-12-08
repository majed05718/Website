const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'api', '.env') });

// Parse Supabase URL to get database connection
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
}

// Extract project ref from URL
const projectRef = supabaseUrl.match(/https:\/\/([^.]+)/)[1];

// Construct connection string for Supabase
const connectionString = `postgresql://postgres.${projectRef}:${supabaseKey}@aws-0-us-east-1.pooler.supabase.com:6543/postgres`;

console.log('🔄 Connecting to database...');
console.log(`📦 Project: ${projectRef}`);

async function runMigration() {
    const client = new Client({
        connectionString,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log('✅ Connected to database\n');

        const sqlPath = path.join(__dirname, 'api', 'migrations', '008_financial_analytics.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        console.log('📝 Executing migration: 008_financial_analytics.sql');
        console.log('⏳ This may take a moment...\n');

        await client.query(sql);

        console.log('✅ Migration executed successfully!\n');

        // Test the migration
        console.log('🧪 Testing migration...');

        // Check tables
        const tablesQuery = `
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name IN ('financial_analytics', 'kpi_tracking');
        `;
        const tablesResult = await client.query(tablesQuery);
        console.log(`✅ Tables created: ${tablesResult.rows.map(r => r.table_name).join(', ')}`);

        // Check RPCs
        const rpcQuery = `
            SELECT routine_name 
            FROM information_schema.routines 
            WHERE routine_schema = 'public' 
            AND routine_name IN ('get_revenue_trends', 'get_outstanding_balance');
        `;
        const rpcResult = await client.query(rpcQuery);
        console.log(`✅ RPC functions created: ${rpcResult.rows.map(r => r.routine_name).join(', ')}\n`);

        console.log('🎉 Migration completed successfully!');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        if (error.detail) console.error('Details:', error.detail);
        process.exit(1);
    } finally {
        await client.end();
    }
}

runMigration();
