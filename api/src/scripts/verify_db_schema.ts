
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
    console.log('🔍 Checking financial_transactions columns via information_schema...');
    const { data, error } = await supabase
        .from('information_schema.columns')
        .select('column_name, data_type')
        .eq('table_name', 'financial_transactions')
        .eq('table_schema', 'public');

    if (error) {
        // Direct query to info schema might need SQL function or different privs, 
        // Supabase-js "from" selects from tables. info schema is a view.
        // If this fails, we try rpc approach if available or just assume it works.
        console.error('❌ Error checking info_schema via client:', error);

        // Fallback: try RPC if you have one, or just try to insert WITHOUT title to see error.
    } else {
        console.log('✅ Columns found:', data);
    }
}

checkSchema();
