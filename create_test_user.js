
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '/var/www/Website/api/.env' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    console.log('URL:', supabaseUrl);
    console.log('Key:', supabaseKey ? 'Set' : 'Missing');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createTestUser() {
    const phone = '+966534567890';
    const email = 'user_fix@example.com'; // Dummy email, we match by phone
    const password = 'Az143134';

    console.log(`Creating test user: ${phone} / ${password}`);

    // 1. Create Auth User
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
        email: email,
        password: password,
        email_confirm: true,
        user_metadata: {
            full_name: 'Test Admin',
            phone_number: phone,
        }
    });

    if (authError) {
        console.error('Auth Error:', authError);
        // If user exists, try to update password
        if (authError.code === 'email_exists' || authError.message?.includes('already registered')) {
            console.log('User exists, proceeding to login...');
        } else {
            return;
        }
    } else {
        console.log('Auth User Created:', authUser.user.id);
    }

    // 2. Check if user exists in DB
    const { data: existingUser } = await supabase
        .from('user_permissions')
        .select('id')
        .eq('phone_number', phone)
        .maybeSingle();

    if (!existingUser) {
        console.log('User not found in DB, inserting...');
        const { error: insertError } = await supabase
            .from('user_permissions')
            .insert({
                phone_number: phone,
                full_name: 'Test Admin',
                email: email,
                role: 'system_admin',
                status: 'active',
                office_id: null,
                permissions: { all: true }
            });

        if (insertError) {
            console.error('Insert Error:', insertError);
            return;
        }
        console.log('User inserted into DB');
    } else {
        console.log('User already exists in DB');
    }

    // 3. Test Local Auth (Simulated)
    console.log('Testing Local Auth...');

    const bcrypt = require('bcrypt');
    const salt = await bcrypt.genSalt();
    const hash = await bcrypt.hash(password, salt);

    console.log('Generated Hash:', hash);

    // Update user with password_hash
    const { error: updateError } = await supabase
        .from('user_permissions')
        .update({ password_hash: hash })
        .eq('phone_number', phone);

    if (updateError) {
        console.error('Update Hash Error:', updateError);
        return;
    }
    console.log('Password hash updated in DB');

    // Verify we can read it back
    const { data: verifyUser, error: verifyError } = await supabase
        .from('user_permissions')
        .select('password_hash')
        .eq('phone_number', phone)
        .single();

    if (verifyError) {
        console.error('Verify Read Error:', verifyError);
    } else {
        console.log('Read back hash:', verifyUser.password_hash);
        const match = await bcrypt.compare(password, verifyUser.password_hash);
        console.log('Password Match:', match);
    }
    // 4. Assign Office (Fix for 403)
    const { data: office } = await supabase
        .from('offices')
        .select('id')
        .limit(1)
        .single();

    if (office) {
        console.log('Found Office:', office.id);
        const { error: officeError } = await supabase
            .from('user_permissions')
            .update({ office_id: office.id })
            .eq('phone_number', phone);

        if (officeError) console.error('Office Update Error:', officeError);
        else console.log('Office assigned to user');
    } else {
        console.log('No offices found to assign');
    }
}

createTestUser();
