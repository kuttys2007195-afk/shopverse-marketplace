const express = require('express');
const router = express.Router();
const {
    createNotification,
    getNotifications,
    getNotificationById,
    markAsRead,
    markAllAsRead,
    deleteNotification
} = require('../controllers/notificationController');

router.post('/', createNotification);
router.get('/', getNotifications);
router.put('/read-all', markAllAsRead);
router.put('/read/:id', markAsRead);
router.get('/:id', getNotificationById);
router.delete('/:id', deleteNotification);

module.exports = router;
