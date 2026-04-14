const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const connectDB = require('./src/config/db');
const augmontOpenApi = require('./src/swagger/augmont-openapi');
const payuOpenApi = require('./src/swagger/payu-openapi');
const combinedOpenApi = require('./src/swagger/combined-openapi');
const appDataOpenApi = require('./src/swagger/app-data-openapi');
const coreApiOpenApi = require('./src/swagger/core-api-openapi');
const { withDynamicServers } = require('./src/swagger/swaggerServerHelpers');

// Load env vars
dotenv.config();

// DB is connected lazily when first route that needs it is hit (not on startup).
// /api/augmont/* does not use DB, so token API never touches MongoDB.

const app = express();
// So `req.protocol` / host match the public URL when behind nginx (x-forwarded-*).
app.set('trust proxy', 1);

const ensureDb = async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        res.status(503).json({
            message: 'Database unavailable',
            hint: 'Add your IP to MongoDB Atlas whitelist: https://www.mongodb.com/docs/atlas/security-whitelist/',
        });
    }
};

// Standard CORS
app.use(cors());

// Body parser (JSON + urlencoded so Postman can POST credentials)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// Swagger: register JSON + redirects BEFORE app.use('/api-docs'), or they get swallowed by swagger-ui
// Servers list uses this request's host (or PUBLIC_API_BASE_URL) so curl examples are not stuck on localhost.
app.get('/api-docs/openapi.json', (req, res) => {
    res.json(withDynamicServers(combinedOpenApi, req));
});
app.get('/api-docs/augmont/openapi.json', (req, res) => {
    res.json(withDynamicServers(augmontOpenApi, req));
});
app.get('/api-docs/payu/openapi.json', (req, res) => {
    res.json(withDynamicServers(payuOpenApi, req));
});
app.get('/api-docs/app-data/openapi.json', (req, res) => {
    res.json(withDynamicServers(appDataOpenApi, req));
});
app.get('/api-docs/core/openapi.json', (req, res) => {
    res.json(withDynamicServers(coreApiOpenApi, req));
});
app.get('/api-docs/augmont', (req, res) => {
    res.redirect(302, '/api-docs');
});
app.get('/api-docs/payu', (req, res) => {
    res.redirect(302, '/api-docs');
});

// Single merged spec — swagger-ui-express overwrites state if mounted twice with different specs
const swaggerUiOptions = {
    customSiteTitle: 'Swarna-Sakhi API',
    customCss: '.swagger-ui .topbar { display: none }',
    swaggerOptions: {
        persistAuthorization: false,
        docExpansion: 'list',
        filter: true,
        tryItOutEnabled: true,
        /** List App — * tags before Augmont / PayU */
        tagsSorter: (a, b) => {
            const rank = (name) => {
                const n = String(name);
                if (n.startsWith('App —')) return 0;
                return 1;
            };
            const d = rank(a) - rank(b);
            if (d !== 0) return d;
            return String(a).localeCompare(String(b));
        },
    },
};

app.use(
    '/api-docs',
    (req, res, next) => {
        req.swaggerDoc = withDynamicServers(combinedOpenApi, req);
        next();
    },
    ...swaggerUi.serveFiles(null, swaggerUiOptions),
    swaggerUi.setup(null, swaggerUiOptions),
);

// Mount routers (augmont has no DB dependency; others use lazy DB connection)
app.use('/api/augmont', require('./src/routes/augmontRoutes'));
app.use('/api/payu', require('./src/routes/payuRoutes'));
app.use('/api/auth', ensureDb, require('./src/routes/authRoutes'));
app.use('/api/users', ensureDb, require('./src/routes/userRoutes'));
app.use('/api/gold-rate', ensureDb, require('./src/routes/goldRateRoutes'));
app.use('/api/kyc', ensureDb, require('./src/routes/kycRoutes'));
app.use('/api/transactions', ensureDb, require('./src/routes/transactionRoutes'));
app.use('/api/withdrawals', ensureDb, require('./src/routes/withdrawalRoutes'));
app.use('/api/wallet', ensureDb, require('./src/routes/walletRoutes'));
app.use('/api/notifications', ensureDb, require('./src/routes/notificationRoutes'));
app.use('/api/news', ensureDb, require('./src/routes/newsRoutes'));
app.use('/api/orders', ensureDb, require('./src/routes/orderRoutes'));

// Default route
app.get('/', (req, res) => {
    res.send('Aura Gold API is running...');
});

const PORT = process.env.BACKEND_PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
