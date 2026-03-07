async function testDashboard() {
    try {
        // 1. Login
        console.log('Logging in...');
        const loginRes = await fetch('http://localhost:3031/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                phone: '+966557431343',
                password: 'Az143134'
            })
        });

        const loginData = await loginRes.json();
        const token = loginData.accessToken; // Fixed key: accessToken

        if (!token) {
            console.error('No token found! Login response:', JSON.stringify(loginData, null, 2));
            return;
        }

        // 2. Get Dashboard
        console.log('Fetching dashboard...');
        const dashRes = await fetch('http://localhost:3031/api/analytics/dashboard', {
            headers: { Authorization: `Bearer ${token}` }
        });

        const dashData = await dashRes.json();
        console.log('Dashboard Status:', dashRes.status);
        console.log('Dashboard Response:', JSON.stringify(dashData, null, 2));

    } catch (error) {
        console.error('Error:', error.message);
    }
}

testDashboard();
