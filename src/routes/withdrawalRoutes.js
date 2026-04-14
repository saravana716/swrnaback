const express = require('express');
const router = express.Router();
const { getWithdrawals, updateWithdrawalStatus } = require('../controllers/withdrawalController');

router.get('/', getWithdrawals);
router.put('/:id', updateWithdrawalStatus);

module.exports = router;
