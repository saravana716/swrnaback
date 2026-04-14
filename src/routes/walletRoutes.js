const express = require('express');
const router = express.Router();
const { adjustWalletBalance } = require('../controllers/walletController');

router.post('/adjust', adjustWalletBalance);

module.exports = router;
