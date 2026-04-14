const mongoose = require('mongoose');

/**
 * Single app + Augmont user record (`users` collection).
 * `uniqueId` is the Augmont merchant user id when linked; name/mobile/email are the app profile.
 */
const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        mobile: { type: String, required: true, unique: true },
        email: { type: String, required: true, unique: true },
        goldBalance: { type: Number, default: 0 },
        walletBalance: { type: Number, default: 0 },
        isBlocked: { type: Boolean, default: false },
        kycStatus: {
            type: String,
            enum: ['pending', 'approved', 'rejected', 'none'],
            default: 'none',
        },
        mpin: { type: String },
        /** Augmont merchant `uniqueId` (sparse: only set after Augmont registration) */
        uniqueId: {
            type: String,
            unique: true,
            sparse: true,
            index: true,
        },
        lastAugmontSyncAt: { type: Date },
        augmontData: { type: mongoose.Schema.Types.Mixed },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    },
);

userSchema.virtual('kycVerificationStatus').get(function () {
    return this.kycStatus;
});

module.exports = mongoose.model('User', userSchema);
