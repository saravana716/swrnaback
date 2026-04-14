const Withdrawal = require('../models/Withdrawal');

// @desc    Get all withdrawals
// @route   GET /api/withdrawals
const getWithdrawals = async (req, res) => {
    try {
        const withdrawals = await Withdrawal.find({}).populate('userId', 'name email mobile').sort({ createdAt: -1 });
        res.json(withdrawals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Approve/Reject withdrawal
// @route   PUT /api/withdrawals/:id
const updateWithdrawalStatus = async (req, res) => {
    try {
        const { status, remarks, paymentRef } = req.body;
        const withdrawal = await Withdrawal.findById(req.params.id);

        if (withdrawal) {
            withdrawal.status = status;
            withdrawal.remarks = remarks;
            withdrawal.paymentRef = paymentRef;
            withdrawal.approvedBy = req.admin?._id;
            withdrawal.approvedAt = Date.now();

            const updatedWithdrawal = await withdrawal.save();
            res.json(updatedWithdrawal);
        } else {
            res.status(404).json({ message: 'Withdrawal not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getWithdrawals, updateWithdrawalStatus };
