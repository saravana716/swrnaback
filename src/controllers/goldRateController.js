const GoldRate = require('../models/GoldRate');

// @desc    Get current gold rate
// @route   GET /api/gold-rate
// @access  Public
const getGoldRate = async (req, res) => {
    try {
        const rate = await GoldRate.findOne().sort({ updatedAt: -1 });
        res.json(rate);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update gold rate manually
// @route   POST /api/gold-rate
// @access  Private/Admin
const updateGoldRate = async (req, res) => {
    try {
        const { baseRate, adminMargin } = req.body;
        const newRate = new GoldRate({
            baseRate,
            adminMargin,
            buyRate: Number(baseRate) + Number(adminMargin),
            sellRate: baseRate,
            updatedBy: req.admin?._id,
        });
        const savedRate = await newRate.save();
        res.status(201).json(savedRate);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { getGoldRate, updateGoldRate };
