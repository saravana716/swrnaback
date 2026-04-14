const mongoose = require('mongoose');

const kycSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    aadhaarNumber: { type: String, required: true },
    panNumber: { type: String, required: true },
    addressProofUrl: { type: String, required: true },
    selfieUrl: { type: String, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    rejectionReason: { type: String },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    verifiedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('KYC', kycSchema);
