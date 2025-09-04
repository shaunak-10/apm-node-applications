const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');
const https = require('https');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- Helper functions ----
async function performComplexCalculation(iterations = 1000) {
    let result = 0;
    for (let i = 0; i < iterations; i++) {
        result += Math.sqrt(i) * Math.sin(i);
        if (i % 200 === 0) {
            await new Promise(resolve => setTimeout(resolve, 1)); // async yield
        }
    }
    return result;
}

async function simulateFileOperations() {
    const tempFile = path.join(__dirname, 'temp_data.txt');
    const data = crypto.randomBytes(512).toString('hex');

    await fs.writeFile(tempFile, data);
    const readData = await fs.readFile(tempFile, 'utf8');
    await fs.unlink(tempFile);

    return readData.length;
}

async function makeExternalApiCall() {
    return new Promise((resolve, reject) => {
        const req = https.get('https://jsonplaceholder.typicode.com/posts/1', (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(data));
                } catch (err) {
                    reject(err);
                }
            });
        });

        req.on('error', reject);
        req.setTimeout(5000, () => {
            req.destroy();
            reject(new Error('Request timeout'));
        });
    });
}

// Fake "service" calls
async function simulateServiceCall(serviceName) {
    const delay = Math.random() * 200 + 50;
    await new Promise(resolve => setTimeout(resolve, delay));

    switch (serviceName) {
        case 'auth':
            return { authenticated: true, userId: crypto.randomInt(1, 1000), delay };
        case 'user':
            return { name: 'Alice', role: 'admin', delay };
        case 'billing':
            return { balance: Math.random() * 1000, currency: 'USD', delay };
        case 'notification':
            return { pendingNotifications: Math.floor(Math.random() * 5), delay };
        default:
            return { service: serviceName, status: 'ok', delay };
    }
}

async function aggregateServiceResults(results) {
    const totalDelay = Object.values(results).reduce((sum, r) => sum + r.delay, 0);
    return {
        totalServices: Object.keys(results).length,
        totalDelay,
        averageDelay: totalDelay / Object.keys(results).length,
        aggregatedAt: new Date().toISOString()
    };
}

// ---- Routes ----
app.get('/', (req, res) => {
    res.send('Hello, World!');
});

app.get('/api', (req, res) => {
    setTimeout(() => res.send('API response after delay'), 200);
});

app.get('/error', (req, res) => {
    throw new Error('Test error for tracing!');
});

app.get('/calculation', async (req, res) => {
    const result = await performComplexCalculation(1500);
    res.json({ result });
});

app.get('/file-ops', async (req, res) => {
    const length = await simulateFileOperations();
    res.json({ fileSize: length });
});

app.get('/external', async (req, res) => {
    try {
        const data = await makeExternalApiCall();
        res.json({ externalData: data });
    } catch (err) {
        res.status(500).json({ error: 'External call failed' });
    }
});

app.get('/complex-operation', async (req, res) => {
    const id = crypto.randomUUID();
    const start = Date.now();

    const [calc, file, api] = await Promise.all([
        performComplexCalculation(2000),
        simulateFileOperations(),
        makeExternalApiCall().catch(() => ({ error: 'External failed' }))
    ]);

    res.json({
        id,
        calculation: calc,
        fileOps: file,
        api,
        processingTime: Date.now() - start
    });
});

app.get('/microservice-simulation', async (req, res) => {
    const services = ['auth', 'user', 'billing', 'notification'];
    const serviceResults = {};

    for (const s of services) {
        serviceResults[s] = await simulateServiceCall(s);
    }

    const aggregated = await aggregateServiceResults(serviceResults);

    res.json({
        services: serviceResults,
        aggregated
    });
});

const host = process.env.HOST || '0.0.0.0';

// ---- Start server ----
app.listen(port,host, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log('Available endpoints:');
    console.log('  GET / - Hello world');
    console.log('  GET /api - Delayed response');
    console.log('  GET /error - Force error');
    console.log('  GET /calculation - CPU heavy task');
    console.log('  GET /file-ops - File operations');
    console.log('  GET /external - External API call');
    console.log('  GET /complex-operation - Multiple async tasks');
    console.log('  GET /microservice-simulation - Fake microservices');
});
