/**
 * Augmont merchant API: login, Bearer token cache, and HTTP helpers.
 * All merchant endpoints (except login) require Authorization: Bearer <token>.
 */

const axios = require('axios');
const FormData = require('form-data');
const { AUGMONT_API_BASE_URL, MERCHANT_V1_PREFIX } = require('../config/augmont');

const LOGIN_PATH = `${MERCHANT_V1_PREFIX}/auth/login`;
const DEFAULT_TIMEOUT_MS = 60000;
const LOGIN_TIMEOUT_MS = 45000;

// Keep hardcoded defaults as primary because current production flow expects them.
// Env vars can still override when explicit credentials are passed to loginRequest.
const DEFAULT_EMAIL = 'tech@fast-metal.com';
const DEFAULT_PASSWORD = 'yCu4VagL^D4`sts';

let cachedToken = null;
let cachedTokenExpiresAt = 0;

const extractTokenFromLoginBody = (data) => {
    const result = data?.result?.data || {};
    let token =
        result.accessToken ?? result.token ?? result.access_token;
    if (!token && result && typeof result === 'object') {
        const keys = Object.keys(result);
        if (keys.length === 1 && typeof result[keys[0]] === 'string') {
            token = keys[0];
        }
    }
    return token;
};

const jwtExpiryMs = (token) => {
    if (!token || typeof token !== 'string') return 0;
    try {
        const part = token.split('.')[1];
        if (!part) return 0;
        const payload = JSON.parse(
            Buffer.from(part, 'base64url').toString('utf8'),
        );
        return (payload.exp || 0) * 1000;
    } catch {
        try {
            const payload = JSON.parse(
                Buffer.from(token.split('.')[1], 'base64').toString('utf8'),
            );
            return (payload.exp || 0) * 1000;
        } catch {
            return 0;
        }
    }
};

/**
 * Raw login (no cache). credentials optional — uses defaults.
 */
const loginRequest = async (credentials = null) => {
    const email = credentials?.email ?? DEFAULT_EMAIL;
    const password = credentials?.password ?? DEFAULT_PASSWORD;

    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);

    return axios.post(`${AUGMONT_API_BASE_URL}${LOGIN_PATH}`, formData, {
        headers: { ...formData.getHeaders() },
        timeout: LOGIN_TIMEOUT_MS,
        validateStatus: () => true,
    });
};

const clearTokenCache = () => {
    cachedToken = null;
    cachedTokenExpiresAt = 0;
};

/** After GET/POST /api/augmont/token, reuse that JWT for merchant calls until exp. */
const primeTokenCache = (token) => {
    if (!token || typeof token !== 'string') return;
    cachedToken = token;
    const exp = jwtExpiryMs(token);
    const now = Date.now();
    cachedTokenExpiresAt = exp > now ? exp : now + 50 * 60 * 1000;
};

/**
 * Bearer token for server-side Augmont calls (cached until ~1 min before JWT exp).
 */
const getBearerToken = async () => {
    const now = Date.now();
    if (cachedToken && now < cachedTokenExpiresAt - 60_000) {
        return cachedToken;
    }

    let response = await loginRequest();
    if (response.status === 408 || response.status === 504) {
        response = await loginRequest();
    }

    if (response.status < 200 || response.status >= 300) {
        const err = new Error(response.data?.message || 'Augmont login failed');
        err.status = response.status;
        err.data = response.data;
        throw err;
    }

    const token = extractTokenFromLoginBody(response.data);
    if (!token) {
        const err = new Error('Augmont login response missing token');
        err.status = 502;
        throw err;
    }

    cachedToken = token;
    const exp = jwtExpiryMs(token);
    cachedTokenExpiresAt =
        exp > now ? exp : now + 50 * 60 * 1000;

    return cachedToken;
};

const merchantUrl = (path) => {
    const p = path.startsWith('/') ? path : `/${path}`;
    return `${AUGMONT_API_BASE_URL}${MERCHANT_V1_PREFIX}${p}`;
};

/**
 * Flat object → multipart FormData (supports userBank[key] style via nested objects).
 */
const objectToFormData = (obj) => {
    const fd = new FormData();
    if (obj == null || typeof obj !== 'object' || Array.isArray(obj)) {
        return fd;
    }

    const append = (key, val) => {
        if (val === undefined || val === null) return;
        if (
            typeof val === 'object' &&
            !Buffer.isBuffer(val) &&
            !(val && val.path && val.fieldname)
        ) {
            if (Array.isArray(val)) {
                val.forEach((item, i) => {
                    if (item && typeof item === 'object') {
                        Object.entries(item).forEach(([k, v]) => {
                            append(`${key}[${i}][${k}]`, v);
                        });
                    }
                });
                return;
            }
            Object.entries(val).forEach(([k, v]) => {
                append(`${key}[${k}]`, v);
            });
            return;
        }
        fd.append(key, val);
    };

    Object.entries(obj).forEach(([k, v]) => append(k, v));
    return fd;
};

const sendResponse = (res, axiosResponse) => {
    res.status(axiosResponse.status).json(axiosResponse.data);
};

const merchantGet = async (req, res, path, params) => {
    const token = await getBearerToken();
    const r = await axios.get(merchantUrl(path), {
        params: params ?? req.query,
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
        },
        timeout: DEFAULT_TIMEOUT_MS,
        validateStatus: () => true,
    });
    sendResponse(res, r);
};

const merchantDelete = async (req, res, path) => {
    const token = await getBearerToken();
    const r = await axios.delete(merchantUrl(path), {
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
        },
        timeout: DEFAULT_TIMEOUT_MS,
        validateStatus: () => true,
    });
    sendResponse(res, r);
};

const merchantPostForm = async (req, res, path, body) => {
    const token = await getBearerToken();
    const fd =
        body instanceof FormData ? body : objectToFormData(body ?? req.body);
    const r = await axios.post(merchantUrl(path), fd, {
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
            ...fd.getHeaders(),
        },
        timeout: DEFAULT_TIMEOUT_MS,
        validateStatus: () => true,
    });
    sendResponse(res, r);
};

const merchantPostUrlEncoded = async (req, res, path, body) => {
    const token = await getBearerToken();
    const payload = body ?? req.body;
    const r = await axios.post(merchantUrl(path), new URLSearchParams(payload), {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/x-www-form-urlencoded',
            Authorization: `Bearer ${token}`,
        },
        timeout: DEFAULT_TIMEOUT_MS,
        validateStatus: () => true,
    });
    sendResponse(res, r);
};

const merchantPutUrlEncoded = async (req, res, path, body) => {
    const token = await getBearerToken();
    const payload = body ?? req.body;
    const r = await axios.put(merchantUrl(path), new URLSearchParams(payload), {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/x-www-form-urlencoded',
            Authorization: `Bearer ${token}`,
        },
        timeout: DEFAULT_TIMEOUT_MS,
        validateStatus: () => true,
    });
    sendResponse(res, r);
};

const merchantPutJson = async (req, res, path, body) => {
    const token = await getBearerToken();
    const payload = body ?? req.body;
    const r = await axios.put(merchantUrl(path), payload, {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        timeout: DEFAULT_TIMEOUT_MS,
        validateStatus: () => true,
    });
    sendResponse(res, r);
};

/** PUT with no body (Augmont FD pre-close / close) */
const merchantPutEmpty = async (req, res, path) => {
    const token = await getBearerToken();
    const r = await axios({
        method: 'PUT',
        url: merchantUrl(path),
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
        },
        timeout: DEFAULT_TIMEOUT_MS,
        validateStatus: () => true,
    });
    sendResponse(res, r);
};

const merchantPostJson = async (req, res, path, body) => {
    const token = await getBearerToken();
    const payload = body ?? req.body;
    const r = await axios.post(merchantUrl(path), payload, {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        timeout: DEFAULT_TIMEOUT_MS,
        validateStatus: () => true,
    });
    sendResponse(res, r);
};

const merchantPatchJson = async (req, res, path, body) => {
    const token = await getBearerToken();
    const payload = body ?? req.body;
    const r = await axios.patch(merchantUrl(path), payload, {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        timeout: DEFAULT_TIMEOUT_MS,
        validateStatus: () => true,
    });
    sendResponse(res, r);
};

module.exports = {
    AUGMONT_API_BASE_URL,
    MERCHANT_V1_PREFIX,
    LOGIN_PATH,
    DEFAULT_EMAIL,
    DEFAULT_PASSWORD,
    loginRequest,
    extractTokenFromLoginBody,
    getBearerToken,
    clearTokenCache,
    primeTokenCache,
    merchantUrl,
    objectToFormData,
    merchantGet,
    merchantDelete,
    merchantPostForm,
    merchantPostUrlEncoded,
    merchantPutUrlEncoded,
    merchantPutJson,
    merchantPutEmpty,
    merchantPatchJson,
    merchantPostJson,
};
