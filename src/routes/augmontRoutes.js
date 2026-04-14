const express = require('express');

const router = express.Router();
const { getAugmontToken } = require('../controllers/augmontController');
const m = require('../controllers/augmontMerchantController');

// Auth (direct Augmont login — no Bearer; use for debugging / manual token)
router.get('/token', getAugmontToken);
router.post('/token', getAugmontToken);

// Postman: POST {{url}}/merchant/v1/auth/login (same as above but path-aligned)
router.post('/v1/auth/login', m.authLoginMultipart, m.authLogin);

// Augmont → your server (configure URL + optional AUGMONT_WEBHOOK_INBOUND_TOKEN with Augmont)
router.post('/webhooks/inbound', m.webhookInbound);

// ——— Merchant v1 proxy (Bearer handled server-side via cached token) ———
// Base URL for clients: /api/augmont/v1/...  →  Augmont .../api/merchant/v1/...
// Catch-all routes at the bottom forward any extra /merchant/v1 paths from Postman.

// Literal paths first (avoid :param catching "schemes", "terms", etc.)
router.get('/v1/master/cities', m.masterCities);
router.get('/v1/master/states', m.masterStates);
router.get('/v1/master/banks', m.masterBanks);

router.get('/v1/products', m.productsList);
router.get('/v1/rates', m.metalRates);
router.get('/v1/rolling-data', m.rollingData);
router.get('/v1/sip/rates', m.sipRates);

router.get('/v1/transfer', m.transferListGlobal);

router.get('/v1/fd/schemes', m.fdSchemes);
router.get('/v1/fd/terms/:schemeId/:uniqueId', m.fdTerms);
router.post('/v1/fd/pre-order', m.multipartFormFields, m.fdPreOrderCalc);
router.post('/v1/fd/create', m.multipartFormFields, m.fdCreate);

router.get('/v1/fd/:merchantTransactionId/detail', m.fdOrderDetail);
router.get('/v1/fd/:transactionId/transactions', m.fdTransactions);
router.put('/v1/fd/:transactionId/pre-close', m.fdPreCloseCalc);
router.put('/v1/fd/:transactionId/close', m.fdClose);
router.get('/v1/fd/:uniqueId/order', m.fdOrderListForUser);
router.get('/v1/fd/:uniqueId/passbook', m.fdPassbook);

router.get('/v1/products/:sku', m.productBySku);

router.post('/v1/users', m.multipartFormFields, m.createUser);

router.put('/v1/users/:uniqueId', m.updateUser);
router.get('/v1/users/:uniqueId', m.userProfile);
router.get('/v1/users/:uniqueId/kyc', m.userKycDetails);
router.post(
    '/v1/users/:uniqueId/kyc',
    m.kycUploadMiddleware,
    m.userKycUpdate,
);
router.get('/v1/users/:uniqueId/passbook', m.userPassbook);

router.post('/v1/users/:uniqueId/banks', m.userBanksCreate);
router.post('/v1/users/:uniqueId/banks/:userBankId', m.userBanksUpdate);
router.get('/v1/users/:uniqueId/banks', m.userBanksList);
router.delete('/v1/users/:uniqueId/banks/:userBankId', m.userBanksDelete);

router.post('/v1/users/:uniqueId/address', m.userAddressCreate);
router.get('/v1/users/:uniqueId/address', m.userAddressList);
router.delete(
    '/v1/users/:uniqueId/address/:userAddressId',
    m.userAddressDelete,
);

router.post('/v1/buy', m.multipartFormFields, m.buy);
router.post('/v1/sell', m.multipartFormFields, m.sell);
router.post('/v1/order', m.multipartFormFields, m.orderCreate);
router.post('/v1/transfer', m.multipartFormFields, m.transferCreate);
// Legacy/alternate path from some Postman collections
router.post('/v1/transfer/transferunits', m.multipartFormFields, m.transferCreate);

router.get('/v1/buy/:merchantTxnId/:uniqueId', m.buyInfo);
router.get('/v1/sell/:merchantTxnId/:uniqueId', m.sellInfo);
router.get('/v1/order/:merchantTxnId/:uniqueId', m.orderInfo);
router.get('/v1/transfer/:merchantTxnId/:uniqueId', m.transferInfo);

router.get('/v1/withdraw/:sellTxnId/:uniqueId', m.withdrawInfo);
router.put('/v1/withdraw/:sellTxnId/:uniqueId', m.withdrawUpdate);

router.get('/v1/invoice/sell/:transactionId', m.invoiceSell);
router.get('/v1/invoice/order/:orderId', m.invoiceOrder);
router.get('/v1/invoice/:transactionId', m.invoiceBuy);

router.get('/v1/:uniqueId/buy', m.buyListForUser);
router.get('/v1/:uniqueId/sell', m.sellListForUser);
router.get('/v1/:uniqueId/order', m.orderListForUser);
router.get('/v1/:uniqueId/transfer', m.transferListForUser);

// ——— Catch-alls: forward any other /merchant/v1/... from Postman (GET/POST/PUT/PATCH/DELETE) ———
router.patch('/v1/*path', m.merchantV1PatchCatchAll);
router.get('/v1/*path', m.merchantV1GetCatchAll);
router.post('/v1/*path', m.postCatchAllMultipart, m.merchantV1PostCatchAll);
router.put('/v1/*path', m.merchantV1PutCatchAll);
router.delete('/v1/*path', m.merchantV1DeleteCatchAll);

module.exports = router;
