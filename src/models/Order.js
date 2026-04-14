const mongoose = require('mongoose');

/**
 * Local order record; links to single `users` doc via userId. `augmontUniqueId` denormalized from Augmont.
 */
const orderSchema = new mongoose.Schema(
    {
        orderType: {
            type: String,
            enum: ['buy', 'sell', 'redeem', 'transfer', 'fd', 'withdraw', 'other'],
            required: true,
            index: true,
        },
        merchantTransactionId: { type: String, index: true },
        augmontUniqueId: { type: String, index: true },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        status: {
            type: String,
            enum: ['pending', 'completed', 'failed', 'cancelled'],
            default: 'pending',
            index: true,
        },
        metalType: { type: String, enum: ['gold', 'silver'] },
        amount: { type: Number },
        quantity: { type: Number },
        lockPrice: { type: Number },
        blockId: { type: String },
        metadata: { type: mongoose.Schema.Types.Mixed },
    },
    { timestamps: true, collection: 'orders' },
);

orderSchema.index({ merchantTransactionId: 1, augmontUniqueId: 1 });

module.exports = mongoose.model('Order', orderSchema);
