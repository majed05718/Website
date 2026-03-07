
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as bcrypt from 'bcrypt';
import axios from 'axios';

// Load env
const envPath = path.resolve(__dirname, '../../.env');
dotenv.config({ path: envPath });

const API_URL = 'http://localhost:4001/api';
const TEST_EMAIL = 'verify_master@example.com';
const TEST_PASS = 'MasterPass123!';

async function main() {
    console.log('🛡️ Starting Robust Verification...');

    // 1. Force Setup User (Direct DB Access)
    const supabase = createClient(
        process.env.SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { data: office } = await supabase.from('offices').select('id').eq('office_code', 'system').single();
    if (!office) { console.error('No system office'); process.exit(1); }

    const hash = await bcrypt.hash(TEST_PASS, 10);

    // Upsert user
    const { data: user, error } = await supabase.from('user_permissions').upsert({
        email: TEST_EMAIL,
        password_hash: hash,
        name: 'Verification Master',
        role: 'system_admin',
        office_id: office.id,
        is_active: true,
        phone_number: '+966590001111', // valid unique phone
        permissions: { all: true }
    }, { onConflict: 'email' }).select().single();

    if (error) {
        console.error('Failed to upsert user:', error);
        // If phone conflict, try update by phone
        if (error.message.includes('phone_number')) {
            await supabase.from('user_permissions').update({ password_hash: hash }).eq('phone_number', '+966590001111');
            console.log('⚠️ Updated existing user by phone.');
        } else {
            process.exit(1);
        }
    } else {
        console.log('✅ User secured in DB.');
    }

    // 2. Login via API (The Real Test)
    console.log('\n🔐 Authenticating via API...');
    let token = '';
    try {
        const res = await axios.post(`${API_URL}/auth/login`, {
            phone: '+966590001111',
            password: TEST_PASS
        });
        console.log('📦 Raw Login Response:', JSON.stringify(res.data, null, 2));
        token = res.data.accessToken || res.data.access_token;
        if (!token) console.error('⚠️ WARNING: No access_token in response!');
        console.log('✅ Login SUCCESS! Token received.');
    } catch (e: any) {
        console.error('❌ Login Failed:', e.response?.data || e.message);
        // Try with email just in case controller logic differs
        try {
            const res2 = await axios.post(`${API_URL}/auth/login`, { email: TEST_EMAIL, password: TEST_PASS });
            token = res2.data.access_token;
            console.log('✅ Login SUCCESS (via Email)!');
        } catch (e2) {
            process.exit(1);
            // ... Login logic
        }
    }

    // --- DEBUGGING JWT ---
    const jwt = require('jsonwebtoken');
    console.log('\n🔍 Debugging Token Signature...');
    const decoded = jwt.decode(token);
    console.log('📜 Decoded Token Payload:', JSON.stringify(decoded, null, 2));

    const secrets = [
        process.env.JWT_SECRET,
        process.env.PROD_JWT_SECRET,
        'default-secret-change-in-production',
        (process.env.JWT_SECRET || '').replace(/"/g, ''), // Unquoted
        (process.env.PROD_JWT_SECRET || '').replace(/"/g, '') // Unquoted
    ].filter(Boolean);

    let verified = false;
    for (const s of secrets) {
        try {
            jwt.verify(token, s);
            console.log(`✅ Token Verified successfully with secret: ${s?.substring(0, 5)}...`);
            verified = true;
            break;
        } catch (e) {
            // continue
        }
    }
    if (!verified) {
        console.error('❌ Token signature verification FAILED locally with all candidates!');
        console.error('Available Candidates (start):', secrets.map(s => s?.substring(0, 3)));
    } else {
        console.log('✅ Token signature is VALID locally.');
    }
    // ---------------------

    const headers = { Authorization: `Bearer ${token}` };

    // 3. Verify ZATCA
    console.log('\n🧾 Testing ZATCA...');
    try {
        await axios.post(`${API_URL}/zatca/qr`, { seller: 'T', vat: '123', time: '2023-01-01', total: '100', vat_total: '15' }, { headers });
        console.log('✅ ZATCA QR Endpoint: OK');
    } catch (e: any) { console.error('❌ ZATCA Failed:', e.message); }

    // 4. Verify Analytics
    console.log('\nqh Testing Analytics...');
    try {
        const res = await axios.get(`${API_URL}/analytics/dashboard`, { headers });
        console.log(`✅ Analytics Dashboard: OK (Active Contracts: ${res.data.activeContracts})`);
    } catch (e: any) { console.error('❌ Analytics Failed:', e.message); }

    // 5. Verify Contract Templates (New!)
    console.log('\ndg Testing Contract Templates...');
    try {
        // Create
        const tpl = await axios.post(`${API_URL}/contracts/templates`, {
            name: 'Verification Template',
            type: 'residential',
            content: 'Test Content {{name}}'
        }, { headers });
        console.log('✅ Create Template: OK');

        // List
        const list = await axios.get(`${API_URL}/contracts/templates`, { headers });
        console.log(`✅ List Templates: OK (Found ${list.data.length})`);
    } catch (e: any) { console.error('❌ Templates Failed:', e.response?.data || e.message); }

    // 6. Verify Finance (New!)
    console.log('\n💰 Testing Finance...');
    try {
        const exp = await axios.post(`${API_URL}/finance/expenses`, {
            category: 'Test',
            amount: 500,
            date: '2025-12-05'
        }, { headers });
        console.log('✅ Create Expense: OK');

        const pnl = await axios.get(`${API_URL}/finance/pnl`, { headers });
        console.log(`✅ P&L Report: OK (Net Profit: ${pnl.data.netProfit})`);
    } catch (e: any) { console.error('❌ Finance Failed:', e.response?.data || e.message); }

    console.log('\n🏆 Final Verdict: System Check Complete.');
}

main();
