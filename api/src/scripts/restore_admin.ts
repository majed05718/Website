
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase credentials in .env');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// 1. Get a valid Office ID
async function restoreAdmin() {
    console.log('🔄 Restoring System Admin User...');
    console.log('🏢 Fetching valid Office ID...');
    const { data: officeData, error: officeError } = await supabase
        .from('offices')
        .select('id')
        .limit(1)
        .single();

    let validOfficeId = '00000000-0000-0000-0000-000000000000';

    if (officeData) {
        validOfficeId = officeData.id;
        console.log(`✅ Found existing office: ${validOfficeId}`);
    } else {
        console.log('⚠️ No office found, creating default office...');
        const { data: newOffice, error: createError } = await supabase
            .from('offices')
            .insert({
                name: 'Default Office',
                code: 'DEF001',
                subscription_status: 'active',
                settings: {}
            })
            .select()
            .single();

        if (createError) {
            console.error('❌ Failed to create office:', createError.message);
            return;
        }
        validOfficeId = newOffice.id;
        console.log(`✅ Created new office: ${validOfficeId}`);
    }

    const adminUser = {
        id: '00000000-0000-0000-0000-000000000000',
        phone_number: '0500000000',
        email: 'admin@example.com',
        role: 'system_admin',
        is_active: true,
        password_hash: '$2b$10$7G.RT4IKqi6FB4/1tWwzLuZz0pWszoBFH/wc243S.827M8M9s/JNO',
        office_id: validOfficeId,
        full_name: 'System Admin',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };

    // Check if user exists by phone
    const { data: existingUser } = await supabase
        .from('user_permissions')
        .select('id')
        .eq('phone_number', adminUser.phone_number)
        .single();

    let result;
    if (existingUser) {
        console.log('🔄 User exists, updating...');
        result = await supabase
            .from('user_permissions')
            .update(adminUser)
            .eq('id', existingUser.id)
            .select();
    } else {
        console.log('➕ User does not exist, inserting...');
        result = await supabase
            .from('user_permissions')
            .insert(adminUser)
            .select();
    }

    if (result.error) {
        console.error('❌ Failed to restore admin:', result.error.message);
        console.error(result.error);
    } else {
        console.log('✅ Admin user restored successfully:', result.data);
    }
}

restoreAdmin();
