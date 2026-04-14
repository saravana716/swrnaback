const Transaction = require('../models/Transaction');

// @desc    Get all transactions
// @route   GET /api/transactions
const getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find({}).populate('userId', 'name email mobile').sort({ createdAt: -1 });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getTransactions };
