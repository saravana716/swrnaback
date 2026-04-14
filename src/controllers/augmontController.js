/**
 * Exposes Augmont login for debugging / manual Bearer token.
 * Server-side merchant calls use augmontService.getBearerToken() instead.
 */

const augmont = require('../services/augmontService');

/** Accept credentials from POST body or query params for easier Postman debugging. */
const resolveCredentials = (req) => {
    if (req.body && typeof req.body.email === 'string' && typeof req.body.password === 'string') {
        return { email: req.body.email.trim(), password: req.body.password };
    }
    if (req.query && typeof req.query.email === 'string' && typeof req.query.password === 'string') {
        return { email: req.query.email.trim(), password: req.query.password };
    }
    return null;
};

// @route   GET|POST /api/augmont/token
const getAugmontToken = async (req, res) => {
    try {
        const credentials = resolveCredentials(req);
        let response;

        try {
            response = await augmont.loginRequest(credentials);
        } catch (err) {
            if (err.code === 'ECONNABORTED') {
                response = await augmont.loginRequest(credentials);
            } else {
                throw err;
            }
        }

        const { status, data } = response;

        if (status < 200 || status >= 300) {
            console.error('Augmont Error Response:', data);

            return res.status(status).json({
                success: false,
                message: data?.message || 'Augmont login failed',
                details: data,
            });
        }

        const result = data?.result?.data || {};
        const token = augmont.extractTokenFromLoginBody(data);

        if (token) {
            augmont.primeTokenCache(token);
        }

        res.json({
            success: true,
            token,
            merchantId:
                result.merchantId ?? result.merchant_id ?? result.sub,
            raw: data,
        });
    } catch (err) {
        console.error(
            'Augmont token fetch error:',
            err.message,
            err.response?.data,
        );

        const status = err.statusCode || err.response?.status || 500;

        res.status(status).json({
            success: false,
            message: 'Failed to get Augmont token',
            error: err.message,
            ...(err.response?.data && { details: err.response.data }),
        });
    }
};

module.exports = { getAugmontToken };
