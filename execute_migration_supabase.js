const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'api', '.env') });

// Parse Supabase URL to get database connection details
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not found');
    process.exit(1);
}

// Extract project ref from Supabase URL
// Format: https://[project-ref].supabase.co
const projectRef = supabaseUrl.match(/https:\/\/([^.]+)/)[1];

// Construct database connection string
// Format: postgresql://postgres.[project-ref]:[password]@aws-0-eu-central-1.pooler.supabase.com:5432/postgres
const connectionString = `postgresql://postgres.${projectRef}:${supabaseKey}@aws-0-us-east-1.pooler.supabase.com:6543/postgres`;

console.log('Project Ref:', projectRef);
console.log('Connecting to database...');

async function executeMigration() {
    const client = new Client({
        connectionString,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log('✓ Connected to database');

        const sql = fs.readFileSync(path.join(__dirname, 'api', 'migrations', '006_create_dashboard_rpc_functions.sql'), 'utf8');

        console.log('Executing migration...');
        await client.query(sql);
        console.log('✓ Migration executed successfully!');

        // Test the function
        console.log('\\nTesting get_properties_by_status...');
        const result = await client.query(
            "SELECT * FROM get_properties_by_status($1)",
            ['afa8e902-c1da-4a83-be65-53b024473fda']
        );
        console.log('Test Result:', result.rows);

    } catch (error) {
        console.error('Error:', error.message);
        if (error.code) console.error('Error Code:', error.code);
    } finally {
        await client.end();
    }
}

executeMigration();
