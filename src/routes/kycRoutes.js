const express = require('express');
const router = express.Router();
const { getPendingKYC, updateKYCStatus } = require('../controllers/kycController');

router.get('/pending', getPendingKYC);
router.put('/:id', updateKYCStatus);

module.exports = router;
