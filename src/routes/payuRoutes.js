const express = require('express');
const router = express.Router();
const { generateHash, getSandboxPayload, createTransaction, handlePaymentSuccess, handlePaymentFailure } = require('../controllers/payuController');

router.post('/generate-hash', generateHash);
router.post('/sandbox-payload', getSandboxPayload);
router.post('/create-transaction', createTransaction);
router.post('/payment-success', handlePaymentSuccess);
router.post('/payment-failure', handlePaymentFailure);

module.exports = router;
