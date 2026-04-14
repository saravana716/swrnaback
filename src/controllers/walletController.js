const User = require('../models/User');

// @desc    Add manual credit/debit to wallet
const adjustWalletBalance = async (req, res) => {
    try {
        const { userId, amount, type, remarks } = req.body;
        const user = await User.findById(userId);

        if (user) {
            if (type === 'credit') {
                user.walletBalance += Number(amount);
            } else {
                user.walletBalance -= Number(amount);
            }
            await user.save();
            res.json({ message: 'Wallet updated', walletBalance: user.walletBalance });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { adjustWalletBalance };
