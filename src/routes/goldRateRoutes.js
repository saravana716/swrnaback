const express = require('express');
const router = express.Router();
const { getGoldRate, updateGoldRate } = require('../controllers/goldRateController');

router.get('/', getGoldRate);
router.post('/', updateGoldRate);

module.exports = router;
