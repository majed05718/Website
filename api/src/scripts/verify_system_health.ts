import axios from 'axios';

const PORT = process.env.PORT || 3040;
const BASE_URL = `http://localhost:${PORT}`;
const API_URL = `${BASE_URL}/api`;
// Use the token you receive from login/signup for testing.
// For automated testing, we might need a way to generate/mock this or use a known user.
// Since I can't interactively login, I will try to use the backend service directly or assume a test user exists if I can read the DB.
// Actually, I can use the same approach as `verify_financials.ts` if it existed, or just direct axios calls if I have a token.
// Since I don't have a token, I might need to simulate a login first.

async function verifySystem() {
    console.log('🚀 Starting Systematic System Verification...');

    // Hardcode based on main.ts "app.setGlobalPrefix('api')"
    const BASE_API_URL = `${BASE_URL}/api`;
    console.log(`ℹ️ Base URL: ${BASE_API_URL}`);

    // 0. Test Generic Endpoint (to see if Prefix works at all)
    try {
        console.log('\n0. 🔍 Testing Generic Endpoint (GET /offices)...');
        // Expecting 401 (Unauthorized) or 200, but NOT 404 if API is up
        await axios.get(`${BASE_API_URL}/offices`);
        console.log('✅ /api/offices is Reachable (Status: 200)');
    } catch (e) {
        if (e.response?.status === 401) {
            console.log('✅ /api/offices is Reachable but Protected (Status: 401) - Prefix works!');
        } else {
            console.log(`❌ /api/offices Failed: ${e.response?.status} ${e.response?.statusText}`);
        }
    }

    let token = '';

    // 1. Login to get Token
    try {
        console.log('\n1. 🔐 Authenticating...');
        // Login as system admin or a standard user
        const loginRes = await axios.post(`${BASE_API_URL}/auth/login`, {
            phone: '0500000000', // Try a common test phone or admin
            password: 'password123'
        });
        token = loginRes.data.accessToken || loginRes.data.access_token;
        console.log('✅ Authentication Successful');
    } catch (error) {
        console.error('❌ Authentication Failed:', error.response?.status, error.response?.data);
        // FORCE CONTINUE to test other endpoints even if login fails (using fake token if needed)
        // return; 
    }

    const headers = { Authorization: `Bearer ${token}` };

    // 2. Verify User Preferences (The 500 Error)
    try {
        console.log('\n2. ⚙️ Verifying User Preferences (PUT /api/user-preferences)...');
        const prefPayload = {
            theme: 'dark',
            dashboard_layout: []
        };
        const res = await axios.put(`${API_URL}/user-preferences`, prefPayload, { headers });
        console.log('✅ User Preferences Update Successful:', res.status);
    } catch (error) {
        console.error('❌ User Preferences Failed:', error.response?.status, error.response?.data);
    }

    // 3. Verify Appointments (The 500 Error)
    try {
        console.log('\n3. 📅 Verifying Appointments (POST /api/appointments)...');
        const appointmentPayload = {
            title: 'Test Appointment',
            date: new Date().toISOString().split('T')[0],
            startTime: '10:00',
            endTime: '11:00',
            type: 'meeting',
            assignedStaffId: '00000000-0000-0000-0000-000000000000' // Valid UUID format
            // Missing 'office_id' might be inferred from token, ensuring payload matches DTO
        };
        const res = await axios.post(`${API_URL}/appointments`, appointmentPayload, { headers });
        console.log('✅ Appointment Creation Successful:', res.status);
    } catch (error) {
        console.error('❌ Appointment Creation Failed:', error.response?.status, error.response?.data);
    }

    // 4. Verify Financial Transactions
    try {
        console.log('\n4. 💰 Verifying Financial Transactions (POST /api/financials/transactions)...');

        // 4a. Fetch Categories to get a valid ID
        let categoryId = null;
        try {
            const catRes = await axios.get(`${API_URL}/financials/categories`, { headers });
            if (catRes.data && catRes.data.length > 0) {
                categoryId = catRes.data[0].id;
                console.log(`ℹ️ Using Category ID: ${categoryId} (${catRes.data[0].name})`);
            }
        } catch (catError) {
            console.log('⚠️ Failed to fetch categories, try default or skip');
        }

        const transactionPayload = {
            title: 'Test Income',
            amount: 5000,
            type: 'income',
            transaction_date: new Date().toISOString(),
            category_id: categoryId // Use ID specifically
        };
        const res = await axios.post(`${API_URL}/financials/transactions`, transactionPayload, { headers });
        console.log('✅ Transaction Creation Successful:', res.status);
    } catch (error) {
        console.error('❌ Transaction Creation Failed:', error.response?.status, error.response?.data);
    }

    // 5. Verify Contracts (The 404 Error)
    try {
        console.log('\n5. 📄 Verifying Contracts Fetch (GET /dashboard/contracts/3)...');
        // Note: This is an API testing script, but the error was on the Frontend route /dashboard/contracts/3?
        // If it's the backend API returning 404 for GET /contracts/3, we test that.
        const res = await axios.get(`${API_URL}/contracts/3`, { headers }); // Assuming API route
        console.log('✅ Contract Fetch Successful:', res.status);
    } catch (error) {
        // 404 is expected if ID 3 doesn't exist, but 500 is not.
        if (error.response?.status === 404) {
            console.log('⚠️ Contract 3 Not Found (Expected if valid ID but missing record): 404');
        } else {
            console.error('❌ Contract Fetch Failed:', error.response?.status, error.response?.data);
        }
    }
}

verifySystem();
