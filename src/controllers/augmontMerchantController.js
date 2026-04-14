/**
 * Proxies Augmont Merchant v1 APIs. All routes use cached Bearer token from augmontService.
 */

const FormData = require('form-data');
const multer = require('multer');

const augmont = require('../services/augmontService');

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 6 * 1024 * 1024 },
});

const handle =
    (fn) =>
    async (req, res) => {
        try {
            await fn(req, res);
        } catch (err) {
            console.error('Augmont merchant:', err.message);
            const status =
                err.status || err.response?.status || 500;
            res.status(status).json({
                success: false,
                message: err.message || 'Augmont request failed',
                ...(err.data && { details: err.data }),
                ...(err.response?.data && { details: err.response.data }),
            });
        }
    };

/** Express 5 wildcard `/v1/*path` → `path` is string[] */
const pathFromWildcard = (req) => {
    const p = req.params.path;
    if (!p) return '';
    return Array.isArray(p) ? p.join('/') : String(p);
};

const hasBody = (body) =>
    !!body && (typeof body !== 'object' || Object.keys(body).length > 0);

// Some clients wrap payload as { data: {...} } / { payload: {...} }.
const normalizeBody = (body) => {
    if (!body || typeof body !== 'object' || Array.isArray(body)) return body;
    const wrappers = ['payload', 'data', 'body', 'request'];
    for (const key of wrappers) {
        if (
            body[key] &&
            typeof body[key] === 'object' &&
            !Array.isArray(body[key]) &&
            Object.keys(body[key]).length > 0
        ) {
            return body[key];
        }
    }
    return body;
};

const forwardPost = (req, res, path, fallback = 'form') => {
    const ct = req.headers['content-type'] || '';
    const body = normalizeBody(req.body);
    if (ct.includes('multipart/form-data')) {
        return augmont.merchantPostForm(req, res, path, body);
    }
    if (ct.includes('application/x-www-form-urlencoded')) {
        return augmont.merchantPostUrlEncoded(req, res, path, body);
    }
    if (ct.includes('application/json')) {
        return augmont.merchantPostJson(req, res, path, body);
    }
    if (fallback === 'urlencoded') {
        return augmont.merchantPostUrlEncoded(req, res, path, body);
    }
    if (fallback === 'json') {
        return augmont.merchantPostJson(req, res, path, body);
    }
    return augmont.merchantPostForm(req, res, path, body);
};

const forwardPut = (req, res, path, fallback = 'json') => {
    const ct = req.headers['content-type'] || '';
    const body = normalizeBody(req.body);
    if (ct.includes('application/x-www-form-urlencoded')) {
        return augmont.merchantPutUrlEncoded(req, res, path, body);
    }
    if (ct.includes('application/json')) {
        return augmont.merchantPutJson(req, res, path, body);
    }
    if (!hasBody(body)) {
        return augmont.merchantPutEmpty(req, res, path);
    }
    if (fallback === 'urlencoded') {
        return augmont.merchantPutUrlEncoded(req, res, path, body);
    }
    return augmont.merchantPutJson(req, res, path, body);
};

// Same as Postman: POST {{url}}/merchant/v1/auth/login (no Bearer; uses form fields)
exports.authLogin = handle(async (req, res) => {
    const input = normalizeBody(req.body) || {};
    const email = input.email || req.query?.email;
    const password = input.password || req.query?.password;
    if (!email || !password) {
        return res.status(400).json({
            message:
                'email and password required (JSON, urlencoded, or multipart form)',
        });
    }
    const response = await augmont.loginRequest({ email, password });
    res.status(response.status).json(response.data);
    if (response.status >= 200 && response.status < 300) {
        const token = augmont.extractTokenFromLoginBody(response.data);
        if (token) augmont.primeTokenCache(token);
    }
});

// ——— Master data ———
exports.masterCities = handle((req, res) =>
    augmont.merchantGet(req, res, '/master/cities'),
);

exports.masterStates = handle((req, res) =>
    augmont.merchantGet(req, res, '/master/states'),
);

/** Bank list (master) — used when linking bank accounts */
exports.masterBanks = handle((req, res) =>
    augmont.merchantGet(req, res, '/master/banks'),
);

// ——— Products ———
exports.productsList = handle((req, res) =>
    augmont.merchantGet(req, res, '/products'),
);

exports.productBySku = handle((req, res) =>
    augmont.merchantGet(req, res, `/products/${req.params.sku}`),
);

// ——— Rates & history ———
exports.metalRates = handle((req, res) =>
    augmont.merchantGet(req, res, '/rates'),
);

exports.rollingData = handle((req, res) =>
    augmont.merchantGet(req, res, '/rolling-data'),
);

// ——— SIP ———
exports.sipRates = handle((req, res) =>
    augmont.merchantGet(req, res, '/sip/rates'),
);

// ——— Users ———
exports.createUser = handle((req, res) =>
    forwardPost(req, res, '/users', 'json'),
);

exports.updateUser = handle((req, res) =>
    forwardPut(req, res, `/users/${req.params.uniqueId}`, 'json'),
);

exports.userProfile = handle((req, res) =>
    augmont.merchantGet(req, res, `/users/${req.params.uniqueId}`),
);

exports.userKycDetails = handle((req, res) =>
    augmont.merchantGet(req, res, `/users/${req.params.uniqueId}/kyc`),
);

exports.userKycUpdate = handle(async (req, res) => {
    const fd = new FormData();
    Object.entries(req.body || {}).forEach(([k, v]) => {
        if (v !== undefined && v !== '') fd.append(k, String(v));
    });
    for (const f of req.files || []) {
        fd.append(f.fieldname, f.buffer, f.originalname);
    }
    await augmont.merchantPostForm(
        req,
        res,
        `/users/${req.params.uniqueId}/kyc`,
        fd,
    );
});

exports.userPassbook = handle((req, res) =>
    augmont.merchantGet(req, res, `/users/${req.params.uniqueId}/passbook`),
);

// ——— User banks ———
exports.userBanksCreate = handle((req, res) =>
    forwardPost(req, res, `/users/${req.params.uniqueId}/banks`, 'urlencoded'),
);

exports.userBanksUpdate = handle((req, res) =>
    forwardPost(
        req,
        res,
        `/users/${req.params.uniqueId}/banks/${req.params.userBankId}`,
        'urlencoded',
    ),
);

exports.userBanksList = handle((req, res) =>
    augmont.merchantGet(req, res, `/users/${req.params.uniqueId}/banks`),
);

exports.userBanksDelete = handle((req, res) =>
    augmont.merchantDelete(
        req,
        res,
        `/users/${req.params.uniqueId}/banks/${req.params.userBankId}`,
    ),
);

// ——— User address ———
exports.userAddressCreate = handle((req, res) =>
    forwardPost(req, res, `/users/${req.params.uniqueId}/address`, 'urlencoded'),
);

exports.userAddressList = handle((req, res) =>
    augmont.merchantGet(req, res, `/users/${req.params.uniqueId}/address`),
);

exports.userAddressDelete = handle((req, res) =>
    augmont.merchantDelete(
        req,
        res,
        `/users/${req.params.uniqueId}/address/${req.params.userAddressId}`,
    ),
);

// ——— Buy ———
exports.buy = handle((req, res) => forwardPost(req, res, '/buy', 'form'));

exports.buyInfo = handle((req, res) =>
    augmont.merchantGet(
        req,
        res,
        `/buy/${req.params.merchantTxnId}/${req.params.uniqueId}`,
    ),
);

exports.buyListForUser = handle((req, res) =>
    augmont.merchantGet(req, res, `/${req.params.uniqueId}/buy`),
);

// ——— Sell ———
exports.sell = handle((req, res) =>
    forwardPost(req, res, '/sell', 'form'),
);

exports.sellInfo = handle((req, res) =>
    augmont.merchantGet(
        req,
        res,
        `/sell/${req.params.merchantTxnId}/${req.params.uniqueId}`,
    ),
);

exports.sellListForUser = handle((req, res) =>
    augmont.merchantGet(req, res, `/${req.params.uniqueId}/sell`),
);

// ——— Redeem / order ———
exports.orderCreate = handle((req, res) =>
    forwardPost(req, res, '/order', 'form'),
);

exports.orderListForUser = handle((req, res) =>
    augmont.merchantGet(req, res, `/${req.params.uniqueId}/order`),
);

exports.orderInfo = handle((req, res) =>
    augmont.merchantGet(
        req,
        res,
        `/order/${req.params.merchantTxnId}/${req.params.uniqueId}`,
    ),
);

// ——— Transfer ———
exports.transferCreate = handle((req, res) =>
    forwardPost(req, res, '/transfer', 'form'),
);

exports.transferInfo = handle((req, res) =>
    augmont.merchantGet(
        req,
        res,
        `/transfer/${req.params.merchantTxnId}/${req.params.uniqueId}`,
    ),
);

exports.transferListGlobal = handle((req, res) =>
    augmont.merchantGet(req, res, '/transfer'),
);

exports.transferListForUser = handle((req, res) =>
    augmont.merchantGet(req, res, `/${req.params.uniqueId}/transfer`),
);

// ——— Withdraw ———
exports.withdrawInfo = handle((req, res) =>
    augmont.merchantGet(
        req,
        res,
        `/withdraw/${req.params.sellTxnId}/${req.params.uniqueId}`,
    ),
);

exports.withdrawUpdate = handle((req, res) =>
    forwardPut(
        req,
        res,
        `/withdraw/${req.params.sellTxnId}/${req.params.uniqueId}`,
        'urlencoded',
    ),
);

// ——— Invoice ———
exports.invoiceBuy = handle((req, res) =>
    augmont.merchantGet(req, res, `/invoice/${req.params.transactionId}`),
);

exports.invoiceSell = handle((req, res) =>
    augmont.merchantGet(req, res, `/invoice/sell/${req.params.transactionId}`),
);

exports.invoiceOrder = handle((req, res) =>
    augmont.merchantGet(req, res, `/invoice/order/${req.params.orderId}`),
);

// ——— FD ———
exports.fdSchemes = handle((req, res) =>
    augmont.merchantGet(req, res, '/fd/schemes'),
);

exports.fdPreOrderCalc = handle((req, res) =>
    forwardPost(req, res, '/fd/pre-order', 'form'),
);

exports.fdCreate = handle((req, res) =>
    forwardPost(req, res, '/fd/create', 'form'),
);

exports.fdOrderDetail = handle((req, res) =>
    augmont.merchantGet(
        req,
        res,
        `/fd/${req.params.merchantTransactionId}/detail`,
    ),
);

exports.fdOrderListForUser = handle((req, res) =>
    augmont.merchantGet(req, res, `/fd/${req.params.uniqueId}/order`),
);

exports.fdPreCloseCalc = handle((req, res) =>
    augmont.merchantPutEmpty(
        req,
        res,
        `/fd/${req.params.transactionId}/pre-close`,
    ),
);

exports.fdClose = handle((req, res) =>
    augmont.merchantPutEmpty(
        req,
        res,
        `/fd/${req.params.transactionId}/close`,
    ),
);

exports.fdTransactions = handle((req, res) =>
    augmont.merchantGet(
        req,
        res,
        `/fd/${req.params.transactionId}/transactions`,
    ),
);

exports.fdPassbook = handle((req, res) =>
    augmont.merchantGet(req, res, `/fd/${req.params.uniqueId}/passbook`),
);

exports.fdTerms = handle((req, res) =>
    augmont.merchantGet(
        req,
        res,
        `/fd/terms/${req.params.schemeId}/${req.params.uniqueId}`,
    ),
);

// ——— Inbound webhook (Augmont → you). Configure URL + token with Augmont. ———
// ——— Fallbacks: any GET/POST/PUT/DELETE under /merchant/v1 not listed above ———
exports.merchantV1GetCatchAll = handle((req, res) => {
    const suffix = pathFromWildcard(req);
    if (!suffix) {
        return res.status(404).json({ message: 'Not found' });
    }
    return augmont.merchantGet(req, res, `/${suffix}`);
});

exports.merchantV1PostCatchAll = handle(async (req, res) => {
    const suffix = pathFromWildcard(req);
    if (!suffix) {
        return res.status(404).json({ message: 'Not found' });
    }
    const augPath = `/${suffix}`;
    const ct = req.headers['content-type'] || '';
    const body = normalizeBody(req.body);
    if (ct.includes('multipart/form-data')) {
        const fd = new FormData();
        Object.entries(body || {}).forEach(([k, v]) => {
            if (v !== undefined && v !== '') fd.append(k, String(v));
        });
        for (const f of req.files || []) {
            fd.append(f.fieldname, f.buffer, f.originalname);
        }
        return augmont.merchantPostForm(req, res, augPath, fd);
    }
    if (ct.includes('application/x-www-form-urlencoded')) {
        return augmont.merchantPostUrlEncoded(req, res, augPath, body);
    }
    return augmont.merchantPostJson(req, res, augPath, body);
});

exports.merchantV1PutCatchAll = handle(async (req, res) => {
    const suffix = pathFromWildcard(req);
    if (!suffix) {
        return res.status(404).json({ message: 'Not found' });
    }
    const augPath = `/${suffix}`;
    const ct = req.headers['content-type'] || '';
    const body = normalizeBody(req.body);
    if (ct.includes('application/x-www-form-urlencoded')) {
        return augmont.merchantPutUrlEncoded(req, res, augPath, body);
    }
    if (
        !body ||
        (typeof body === 'object' && Object.keys(body).length === 0)
    ) {
        return augmont.merchantPutEmpty(req, res, augPath);
    }
    return augmont.merchantPutJson(req, res, augPath, body);
});

exports.merchantV1DeleteCatchAll = handle((req, res) => {
    const suffix = pathFromWildcard(req);
    if (!suffix) {
        return res.status(404).json({ message: 'Not found' });
    }
    return augmont.merchantDelete(req, res, `/${suffix}`);
});

exports.merchantV1PatchCatchAll = handle((req, res) => {
    const suffix = pathFromWildcard(req);
    if (!suffix) {
        return res.status(404).json({ message: 'Not found' });
    }
    return augmont.merchantPatchJson(req, res, `/${suffix}`, normalizeBody(req.body));
});

exports.webhookInbound = (req, res) => {
    const expected = process.env.AUGMONT_WEBHOOK_INBOUND_TOKEN;
    if (expected) {
        const auth = req.headers.authorization || '';
        const token = auth.startsWith('Bearer ')
            ? auth.slice(7)
            : req.headers['x-webhook-token'];
        if (token !== expected) {
            return res.status(401).json({ message: 'Invalid webhook token' });
        }
    }
    console.log('Augmont webhook:', req.body?.type, req.body);
    res.status(200).json({ response: 'Success' });
};

exports.kycUploadMiddleware = upload.any();

/** For POST /v1/auth/login (multipart fields only) */
exports.authLoginMultipart = upload.none();

/** Multipart form-data (fields only) → req.body — required for /v1/buy, sell, etc. when using Swagger form-data */
exports.multipartFormFields = upload.none();

/** For catch-all POST that may be multipart */
exports.postCatchAllMultipart = upload.any();
