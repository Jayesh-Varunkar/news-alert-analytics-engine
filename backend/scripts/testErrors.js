const http = require('http');

const makeRequest = (options, postData = null) => {
    return new Promise((resolve, reject) => {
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
                        body: JSON.parse(data)
                    });
                } catch {
                    resolve({
                        statusCode: res.statusCode,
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
        console.log('Sending requests to API endpoints to trigger errors...');

        // 1. GET /api/news?limit=-1 (Invalid limit structure validation)
        const res1 = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/news?limit=-1',
            method: 'GET'
        });
        console.log('\n--- Test 1: Query Validation Error ---');
        console.log('Expected Status: 400');
        console.log('Actual Status:', res1.statusCode);
        console.log('Body:', JSON.stringify(res1.body, null, 2));

        // 2. POST /api/alerts/configure (Missing Body fields)
        const res2 = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/alerts/configure',
            method: 'POST'
        }, {
            category: ''
        });
        console.log('\n--- Test 2: Body Validation Error ---');
        console.log('Expected Status: 400');
        console.log('Actual Status:', res2.statusCode);
        console.log('Body:', JSON.stringify(res2.body, null, 2));

        // 3. GET /api/non-existent-endpoint (404 Routing)
        const res3 = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/non-existent-endpoint',
            method: 'GET'
        });
        console.log('\n--- Test 3: Route Not Found (404) Error ---');
        console.log('Expected Status: 404');
        console.log('Actual Status:', res3.statusCode);
        console.log('Body:', JSON.stringify(res3.body, null, 2));

        console.log('\nError validation testing completed.');
        process.exit(0);
    } catch (err) {
        console.error('Request failed:', err.message);
        process.exit(1);
    }
};

run();
