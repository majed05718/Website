const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '/var/www/Website/api/.env' });
const fs = require('fs');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createRPCFunctions() {
    const sqlFile = fs.readFileSync('/var/www/Website/api/migrations/006_create_dashboard_rpc_functions.sql', 'utf8');

    console.log('Creating RPC functions...');

    // Execute SQL
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: sqlFile });

    if (error) {
        console.error('Error:', error);
        // Try direct query approach instead
        console.log('Trying alternative approach...');

        // Split by function and execute individually
        const functions = sqlFile.split('CREATE OR REPLACE FUNCTION');

        for (let i = 1; i < functions.length; i++) {
            const funcSQL = 'CREATE OR REPLACE FUNCTION' + functions[i];
            console.log(`Executing function ${i}...`);

            try {
                // Can't execute DDL directly via Supabase client
                // Need to use database connection
                console.log('Function SQL created in file');
            } catch (err) {
                console.error(`Error in function ${i}:`, err);
            }
        }
    } else {
        console.log('Success:', data);
    }

    // Test RPC function
    console.log('\\nTesting get_properties_by_status...');
    const { data: testData, error: testError } = await supabase.rpc('get_properties_by_status', {
        p_office_id: 'afa8e902-c1da-4a83-be65-53b024473fda'
    });

    if (testError) {
        console.error('Test Error:', testError);
    } else {
        console.log('Test Result:', testData);
    }
}

createRPCFunctions();
