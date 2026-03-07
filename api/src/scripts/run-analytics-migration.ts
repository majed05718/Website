import { Client } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

// Load env vars manually
const envPath = path.resolve(__dirname, '../../.env');
console.log('Loading .env from:', envPath);
let databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  try {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const match = envContent.match(/DATABASE_URL=(.*)/);
    if (match && match[1]) {
      databaseUrl = match[1].trim();
      // Remove quotes if present
      if ((databaseUrl.startsWith('"') && databaseUrl.endsWith('"')) ||
        (databaseUrl.startsWith("'") && databaseUrl.endsWith("'"))) {
        databaseUrl = databaseUrl.slice(1, -1);
      }
      console.log('Found DATABASE_URL in .env');
    }
  } catch (err) {
    console.error('Failed to read .env file:', err);
  }
}

async function runMigration() {
  if (!databaseUrl) {
    console.error('DATABASE_URL is not defined');
    process.exit(1);
  }

  const client = new Client({
    connectionString: databaseUrl,
  });

  try {
    await client.connect();
    console.log('Connected to database');

    const migrationPath = path.join(__dirname, '../database/migrations/analytics_rpc_functions.sql');
    const sql = fs.readFileSync(migrationPath, 'utf8');

    console.log('Executing migration...');
    await client.query(sql);
    console.log('Migration completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await client.end();
  }
}

runMigration();
