const { Notification, Product, User } = require('../models');
const { Op } = require('sequelize');

// @desc    Create a new notification (System / Trigger event)
// @route   POST /api/notifications
// @access  Protected / System
exports.createNotification = async (req, res) => {
    try {
        let userId = req.body.userId || req.user?.id;
        if (!userId) {
            const buyer = await User.findOne({ where: { role: 'Buyer' } });
            userId = buyer ? buyer.id : 1;
        }

        const { title, message, type = 'AdminAnnouncement', productId } = req.body;

        if (!title || !message) {
            return res.status(400).json({
                success: false,
                message: 'Title and message are required for notifications'
            });
        }

        const notification = await Notification.create({
            userId: parseInt(userId, 10),
            title: title.trim(),
            message: message.trim(),
            type,
            productId: productId ? parseInt(productId, 10) : null,
            isRead: false
        });

        const createdNotif = await Notification.findByPk(notification.id, {
            include: [{ model: Product, as: 'product' }]
        });

        // Socket.io Emit
        const io = req.app.get('socketio');
        if (io) {
            io.emit('new_notification', {
                userId,
                notification: createdNotif
            });

            // Compute new unread count
            const unreadCount = await Notification.count({
                where: { userId, isRead: false }
            });
            io.emit('notification_count_updated', { userId, unreadCount });
        }

        res.status(201).json({
            success: true,
            message: 'Notification created successfully',
            data: createdNotif
        });
    } catch (error) {
        console.error('Error creating notification:', error);
        res.status(500).json({
            success: false,
            message: 'Server error creating notification',
            error: error.message
        });
    }
};

// @desc    Get user notifications (Supports search, filter by type, isRead filter, limit/pagination)
// @route   GET /api/notifications
// @access  Protected
exports.getNotifications = async (req, res) => {
    try {
        let userId = req.user?.id;
        if (!userId) {
            const buyer = await User.findOne({ where: { role: 'Buyer' } });
            userId = buyer ? buyer.id : 1;
        }

        const { search, type, isRead, limit = 50 } = req.query;

        let whereConditions = { userId };

        if (type && type !== 'all') {
            whereConditions.type = type;
        }

        if (isRead !== undefined && isRead !== 'all') {
            whereConditions.isRead = isRead === 'true' || isRead === true;
        }

        if (search) {
            whereConditions[Op.and] = [
                { userId },
                {
                    [Op.or]: [
                        { title: { [Op.like]: `%${search}%` } },
                        { message: { [Op.like]: `%${search}%` } }
                    ]
                }
            ];
        }

        const notifications = await Notification.findAll({
            where: whereConditions,
            order: [['createdAt', 'DESC']],
            limit: parseInt(limit, 10),
            include: [{ model: Product, as: 'product' }]
        });

        const unreadCount = await Notification.count({
            where: { userId, isRead: false }
        });

        res.status(200).json({
            success: true,
            count: notifications.length,
            unreadCount,
            data: notifications
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching notifications',
            error: error.message
        });
    }
};

// @desc    Get single notification by ID
// @route   GET /api/notifications/:id
// @access  Protected
exports.getNotificationById = async (req, res) => {
    try {
        const notification = await Notification.findByPk(req.params.id, {
            include: [{ model: Product, as: 'product' }]
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: `Notification not found with id ${req.params.id}`
            });
        }

        res.status(200).json({
            success: true,
            data: notification
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching notification',
            error: error.message
        });
    }
};

// @desc    Mark single notification as read
// @route   PUT /api/notifications/read/:id
// @access  Protected
exports.markAsRead = async (req, res) => {
    try {
        const notification = await Notification.findByPk(req.params.id);

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: `Notification not found with id ${req.params.id}`
            });
        }

        notification.isRead = true;
        await notification.save();

        const unreadCount = await Notification.count({
            where: { userId: notification.userId, isRead: false }
        });

        const io = req.app.get('socketio');
        if (io) {
            io.emit('notification_count_updated', { userId: notification.userId, unreadCount });
        }

        res.status(200).json({
            success: true,
            message: 'Notification marked as read',
            unreadCount,
            data: notification
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error marking notification as read',
            error: error.message
        });
    }
};

// @desc    Mark ALL notifications as read for current user
// @route   PUT /api/notifications/read-all
// @access  Protected
exports.markAllAsRead = async (req, res) => {
    try {
        let userId = req.user?.id;
        if (!userId) {
            const buyer = await User.findOne({ where: { role: 'Buyer' } });
            userId = buyer ? buyer.id : 1;
        }

        await Notification.update(
            { isRead: true },
            { where: { userId, isRead: false } }
        );

        const io = req.app.get('socketio');
        if (io) {
            io.emit('notification_count_updated', { userId, unreadCount: 0 });
        }

        res.status(200).json({
            success: true,
            message: 'All notifications marked as read',
            unreadCount: 0
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error marking all notifications as read',
            error: error.message
        });
    }
};

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Protected
exports.deleteNotification = async (req, res) => {
    try {
        const notification = await Notification.findByPk(req.params.id);

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: `Notification not found with id ${req.params.id}`
            });
        }

        const userId = notification.userId;
        await notification.destroy();

        const unreadCount = await Notification.count({
            where: { userId, isRead: false }
        });

        const io = req.app.get('socketio');
        if (io) {
            io.emit('notification_count_updated', { userId, unreadCount });
        }

        res.status(200).json({
            success: true,
            message: 'Notification deleted successfully',
            unreadCount
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting notification',
            error: error.message
        });
    }
};
