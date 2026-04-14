const mongoose = require('mongoose');

/**
 * In-app / push notification records (`notifications` collection).
 * `userId` null = broadcast (all users); set for a single-user notification.
 */
const notificationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
            index: true,
        },
        title: { type: String, required: true },
        message: { type: String, required: true },
        type: {
            type: String,
            enum: ['info', 'promo', 'alert', 'transaction'],
            default: 'info',
            index: true,
        },
        isRead: { type: Boolean, default: false, index: true },
        readAt: { type: Date },
        metadata: { type: mongoose.Schema.Types.Mixed },
    },
    { timestamps: true, collection: 'notifications' },
);

module.exports = mongoose.model('Notification', notificationSchema);
