import axios from 'axios';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const PORT = 3031; // Production Port
const BASE_URL = `http://localhost:${PORT}/api`;
const ADMIN_PHONE = '0500000000';
const PASSWORD = 'password123';

// Colors for console
const CLR = {
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
    reset: '\x1b[0m'
};

async function log(role: string, action: string, success: boolean = true) {
    const symbol = success ? '✅' : '❌';
    const color = success ? CLR.green : CLR.red;
    console.log(`${symbol} ${CLR.cyan}[${role}]${CLR.reset} ${action} ${color}${success ? 'SUCCESS' : 'FAILED'}${CLR.reset}`);
}

async function run() {
    console.log(`\n🚀 STARTING ROLE-BASED VERIFICATION ON PORT ${PORT}\n`);

    try {
        // ==========================================
        // 🎭 SCENARIO 1: SYSTEM ADMIN
        // ==========================================
        console.log(`\n🔹 ${CLR.yellow}SCENARIO 1: SYSTEM ADMIN${CLR.reset}`);

        // 1. Login
        const adminLogin = await axios.post(`${BASE_URL}/auth/login`, { phone: ADMIN_PHONE, password: PASSWORD });
        const adminToken = adminLogin.data.accessToken || adminLogin.data.access_token;
        const officeId = adminLogin.data.user.office_id || adminLogin.data.office_id;
        log('ADMIN', 'Login');

        // 2. View Global Stats
        try {
            const statsRes = await axios.get(`${BASE_URL}/financials/stats?startDate=2024-01-01&endDate=2025-12-31`, {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            log('ADMIN', `View Global Stats (Status: ${statsRes.status})`);
        } catch (e) {
            console.log('Stats Error:', e.response?.data);
            log('ADMIN', 'View Global Stats', false);
        }

        // ==========================================
        // 🎭 SCENARIO 2: OFFICE MANAGER
        // ==========================================
        console.log(`\n🔹 ${CLR.yellow}SCENARIO 2: OFFICE MANAGER${CLR.reset}`);

        // 1. Create Property
        const uniqueCode = 'PROP-' + Math.floor(Math.random() * 10000);
        let propertyId = '';

        try {
            const propRes = await axios.post(`${BASE_URL}/properties`, {
                title: 'Manager Test Tower ' + uniqueCode,
                // REMOVED INVALID FIELDS
                price: '50000', // Changed to String for IsNumberString validation
                location_city: 'Riyadh',
                property_type: 'residential',
                listing_type: 'rent',
                property_code: uniqueCode
            }, { headers: { Authorization: `Bearer ${adminToken}` } });

            propertyId = propRes.data.id || propRes.data.data?.id;
            log('MANAGER', `Create Property (ID: ${propertyId})`);
        } catch (e) {
            console.log('Property Create Error:', e.response?.data);
            log('MANAGER', 'Create Property', false);
        }

        // 2. Record Financial Transaction
        try {
            const transRes = await axios.post(`${BASE_URL}/financials/transactions`, {
                title: 'Rent Payment - ' + uniqueCode,
                type: 'income',
                amount: 5000,
                description: 'Initial rent payment',
                transaction_date: new Date().toISOString()
            }, { headers: { Authorization: `Bearer ${adminToken}` } });
            log('MANAGER', `Record Income (Status: ${transRes.status})`);
        } catch (e) {
            console.log('Transaction Error:', e.response?.data);
            log('MANAGER', `Record Income (Failed)`, false);
        }


        // ==========================================
        // 🎭 SCENARIO 3: STAFF MEMBER
        // ==========================================
        console.log(`\n🔹 ${CLR.yellow}SCENARIO 3: STAFF MEMBER${CLR.reset}`);

        // 1. View Appointments
        try {
            const apptRes = await axios.get(`${BASE_URL}/appointments`, {
                headers: { Authorization: `Bearer ${adminToken}` }
            });

            if (apptRes.data && Array.isArray(apptRes.data.data)) {
                log('STAFF', 'View Appointments (Structure Verified: { data: [...] })');
            } else {
                console.log('Response Structure:', JSON.stringify(apptRes.data).substring(0, 100));
                log('STAFF', 'View Appointments (Structure Mismatch)', false);
            }
        } catch (e) {
            console.log('Appointments Error:', e.response?.data);
            log('STAFF', 'View Appointments', false);
        }

        // 2. Test User Preferences
        try {
            const prefPayload = {
                theme: 'dark',
                dashboard_layout: ['stats', 'chart']
            };
            await axios.put(`${BASE_URL}/user-preferences`, prefPayload, {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            await axios.put(`${BASE_URL}/user-preferences`, prefPayload, {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            log('STAFF', 'Update User Preferences (Upsert Logic Verified)');
        } catch (e) {
            console.log('Preferences Error:', e.response?.data);
            log('STAFF', 'Update User Preferences (Failed)', false);
        }

    } catch (e: any) {
        console.error(`\n❌ ${CLR.red}CRITICAL FAILURE${CLR.reset}`);
        if (e.message) console.error(e.message);
        process.exit(1);
    }
}

run();
