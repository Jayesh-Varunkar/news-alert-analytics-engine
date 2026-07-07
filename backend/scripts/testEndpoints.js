const http = require('http');

const makeRequest = (options, postData = null) => {
    return new Promise((resolve, reject) => {
        // Merge Content-Length if sending body data
        const headers = { ...(options.headers || {}) };
        if (postData) {
            headers['Content-Type'] = 'application/json';
            headers['Content-Length'] = Buffer.byteLength(JSON.stringify(postData));
        }

        const req = http.request({ ...options, headers }, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                try {
                    resolve({
                        statusCode: res.statusCode,
                        headers: res.headers,
                        body: JSON.parse(data)
                    });
                } catch {
                    resolve({
                        statusCode: res.statusCode,
                        headers: res.headers,
                        body: data
                    });
                }
            });
        });

        req.on('error', (e) => reject(e));

        if (postData) {
            req.write(JSON.stringify(postData));
        }
        req.end();
    });
};

const run = async () => {
    try {
        console.log('Sending requests to API endpoints...');

        // 1. GET /api/news
        const newsRes = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/news?page=1&limit=2',
            method: 'GET'
        });
        console.log('\n--- GET /api/news Response ---');
        console.log('Status Code:', newsRes.statusCode);
        console.log('Body:', JSON.stringify(newsRes.body, null, 2));

        // 2. GET /api/analytics/summary
        const analyticsRes = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/analytics/summary',
            method: 'GET'
        });
        console.log('\n--- GET /api/analytics/summary Response ---');
        console.log('Status Code:', analyticsRes.statusCode);
        console.log('Body:', JSON.stringify(analyticsRes.body, null, 2));

        // 3. POST /api/alerts/configure (Invalid Payload - should return 400 Joi error)
        const invalidAlertRes = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/alerts/configure',
            method: 'POST'
        }, {
            category: 'Technology'
            // missing threshold and windowMinutes
        });
        console.log('\n--- POST /api/alerts/configure (Invalid Payload) Response ---');
        console.log('Status Code:', invalidAlertRes.statusCode);
        console.log('Body:', JSON.stringify(invalidAlertRes.body, null, 2));

        // 4. POST /api/alerts/configure (Valid Payload)
        const validAlertRes = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/alerts/configure',
            method: 'POST'
        }, {
            category: 'Technology',
            threshold: 1, // trigger alert quickly
            windowMinutes: 60
        });
        console.log('\n--- POST /api/alerts/configure (Valid) Response ---');
        console.log('Status Code:', validAlertRes.statusCode);
        console.log('Body:', JSON.stringify(validAlertRes.body, null, 2));

        // 5. GET /api/alerts/status
        const statusRes = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/alerts/status',
            method: 'GET'
        });
        console.log('\n--- GET /api/alerts/status Response ---');
        console.log('Status Code:', statusRes.statusCode);
        console.log('Body:', JSON.stringify(statusRes.body, null, 2));

        console.log('\nVerification suite completed execution.');
        process.exit(0);
    } catch (err) {
        console.error('Request failed:', err.message);
        process.exit(1);
    }
};

run();
