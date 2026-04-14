/**
 * Augmont Merchant API base URL (UAT vs prod via env).
 * Paths in docs are relative to this + /merchant/v1/...
 */
const AUGMONT_API_BASE_URL =
    process.env.AUGMONT_API_BASE_URL || 'https://uat-api.augmontgold.com/api';

const MERCHANT_V1_PREFIX = '/merchant/v1';

module.exports = {
    AUGMONT_API_BASE_URL,
    MERCHANT_V1_PREFIX,
};
