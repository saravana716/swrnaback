const KYC = require('../models/KYC');
const User = require('../models/User');

// @desc    Get all pending KYC
// @route   GET /api/kyc/pending
const getPendingKYC = async (req, res) => {
    try {
        const kycs = await KYC.find({ status: 'pending' }).populate('userId', 'name email mobile');
        res.json(kycs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Approve/Reject KYC
// @route   PUT /api/kyc/:id
const updateKYCStatus = async (req, res) => {
    try {
        const { status, rejectionReason } = req.body;
        const kyc = await KYC.findById(req.params.id);

        if (kyc) {
            kyc.status = status;
            kyc.rejectionReason = rejectionReason;
            kyc.verifiedBy = req.admin?._id;
            kyc.verifiedAt = Date.now();

            const updatedKYC = await kyc.save();

            // Update user kycStatus
            await User.findByIdAndUpdate(kyc.userId, { kycStatus: status });

            res.json(updatedKYC);
        } else {
            res.status(404).json({ message: 'KYC record not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getPendingKYC, updateKYCStatus };
