const Notification = require('../models/Notification');

const listNotifications = async (req, res) => {
    try {
        const { userId, isRead, type } = req.query;
        const q = {};
        if (userId) q.userId = userId;
        if (isRead !== undefined) q.isRead = isRead === 'true' || isRead === '1';
        if (type) q.type = type;
        const items = await Notification.find(q)
            .sort({ createdAt: -1 })
            .populate('userId', 'name email mobile');
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getNotificationById = async (req, res) => {
    try {
        const doc = await Notification.findById(req.params.id).populate(
            'userId',
            'name email mobile',
        );
        if (!doc) return res.status(404).json({ message: 'Not found' });
        res.json(doc);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createNotification = async (req, res) => {
    try {
        const doc = await Notification.create(req.body);
        res.status(201).json(doc);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const markNotificationRead = async (req, res) => {
    try {
        const doc = await Notification.findByIdAndUpdate(
            req.params.id,
            { isRead: true, readAt: new Date() },
            { new: true },
        );
        if (!doc) return res.status(404).json({ message: 'Not found' });
        res.json(doc);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const deleteNotification = async (req, res) => {
    try {
        const doc = await Notification.findByIdAndDelete(req.params.id);
        if (!doc) return res.status(404).json({ message: 'Not found' });
        res.json({ message: 'Deleted', id: req.params.id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/** Persists a broadcast row (`userId` null) and logs; wire FCM etc. here later. */
const sendBroadcast = async (req, res) => {
    try {
        const { title, message, target } = req.body;
        if (!title || !message) {
            return res
                .status(400)
                .json({ message: 'title and message are required' });
        }
        console.log(`Sending notification: ${title} to ${target}`);
        const doc = await Notification.create({
            userId: null,
            title,
            message,
            type: 'info',
            metadata: { target: target || 'all', channel: 'broadcast' },
        });
        res.json({
            message: 'Notification broadcasted successfully',
            notification: doc,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    listNotifications,
    getNotificationById,
    createNotification,
    markNotificationRead,
    deleteNotification,
    sendBroadcast,
};
