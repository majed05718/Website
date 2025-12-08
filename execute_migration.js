const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'api', '.env') });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    console.error('DATABASE_URL not found');
    process.exit(1);
}

async function executeMigration() {
    const client = new Client({ connectionString });

    try {
        await client.connect();
        console.log('Connected to database');

        const sql = fs.readFileSync('/var/www/Website/api/migrations/006_create_dashboard_rpc_functions.sql', 'utf8');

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
    } finally {
        await client.end();
    }
}

executeMigration();
