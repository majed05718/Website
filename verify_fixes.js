async function verifyFixes() {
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
        const token = loginData.accessToken;

        if (!token) {
            console.error('No token found!');
            return;
        }

        // 2. Test Appointments Calendar
        console.log('Testing Appointments Calendar...');
        const calRes = await fetch('http://localhost:3031/api/appointments/calendar?startDate=2025-01-01&endDate=2025-12-31', {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Calendar Status:', calRes.status);
        if (calRes.ok) {
            const calData = await calRes.json();
            console.log('Calendar Data Length:', calData.length);
        } else {
            console.log('Calendar Error:', await calRes.text());
        }

        // 3. Test Staff List
        console.log('Testing Staff List...');
        const staffRes = await fetch('http://localhost:3031/api/staff', {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Staff Status:', staffRes.status);
        if (staffRes.ok) {
            const staffData = await staffRes.json();
            console.log('Staff Data Length:', staffData.length);
        } else {
            console.log('Staff Error:', await staffRes.text());
        }

    } catch (error) {
        console.error('Error:', error.message);
    }
}

verifyFixes();
