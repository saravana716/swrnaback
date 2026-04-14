const express = require('express');
const router = express.Router();
const {
    listNotifications,
    getNotificationById,
    createNotification,
    markNotificationRead,
    deleteNotification,
    sendBroadcast,
} = require('../controllers/notificationController');

router.get('/', listNotifications);
router.post('/', createNotification);
router.post('/broadcast', sendBroadcast);
router.patch('/:id/read', markNotificationRead);
router.get('/:id', getNotificationById);
router.delete('/:id', deleteNotification);

module.exports = router;
