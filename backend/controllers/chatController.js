const { Conversation, Message, Product, User, Category } = require('../models');
const { Op } = require('sequelize');

// @desc    Send a new chat message (Auto-finds/creates conversation)
// @route   POST /api/messages
// @access  Protected
exports.sendMessage = async (req, res) => {
    try {
        let senderId = req.user?.id;
        if (!senderId) {
            const defaultUser = await User.findOne({ where: { role: 'Buyer' } });
            senderId = defaultUser ? defaultUser.id : 1;
        }

        const {
            conversationId,
            productId,
            receiverId,
            message,
            messageType = 'text',
            image,
            replyToId
        } = req.body;

        let conversation = null;

        if (conversationId) {
            conversation = await Conversation.findByPk(conversationId);
        }

        // If conversation not provided or not found, find or create one
        if (!conversation && productId && receiverId) {
            const prod = await Product.findByPk(productId);
            if (prod) {
                const buyerId = senderId === prod.sellerId ? receiverId : senderId;
                const sellerId = prod.sellerId;

                [conversation] = await Conversation.findOrCreate({
                    where: {
                        buyerId: parseInt(buyerId, 10),
                        sellerId: parseInt(sellerId, 10),
                        productId: parseInt(productId, 10)
                    },
                    defaults: {
                        buyerId: parseInt(buyerId, 10),
                        sellerId: parseInt(sellerId, 10),
                        productId: parseInt(productId, 10),
                        lastMessage: message || 'Attachment'
                    }
                });
            }
        }

        if (!conversation) {
            return res.status(400).json({
                success: false,
                message: 'Invalid conversation or missing product/receiver details'
            });
        }

        // Determine actual receiverId if not passed
        const actualReceiverId = receiverId || (senderId === conversation.buyerId ? conversation.sellerId : conversation.buyerId);

        // Construct Message text representation for lastMessage
        let lastMsgText = message ? message.trim() : '';
        if (messageType === 'image') lastMsgText = '📷 Image attached';
        if (messageType === 'offer') lastMsgText = `🏷️ Offer Shared: ${message}`;
        if (messageType === 'product') lastMsgText = `📦 Product Shared: ${message}`;

        const newMsg = await Message.create({
            conversationId: conversation.id,
            senderId: parseInt(senderId, 10),
            receiverId: parseInt(actualReceiverId, 10),
            message: message ? message.trim() : '',
            messageType: messageType || 'text',
            image: image || null,
            replyToId: replyToId ? parseInt(replyToId, 10) : null,
            isRead: false
        });

        // Update Conversation lastMessage & timestamp
        conversation.lastMessage = lastMsgText;
        await conversation.save();

        const createdMsg = await Message.findByPk(newMsg.id, {
            include: [
                { model: User, as: 'sender', attributes: ['id', 'fullName', 'profilePicture'] },
                { model: User, as: 'receiver', attributes: ['id', 'fullName', 'profilePicture'] }
            ]
        });

        // Socket.io Real-Time Emit
        const io = req.app.get('socketio');
        if (io) {
            io.emit('receive_message', {
                conversationId: conversation.id,
                message: createdMsg
            });
        }

        res.status(201).json({
            success: true,
            message: 'Message sent successfully',
            data: {
                message: createdMsg,
                conversationId: conversation.id
            }
        });
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({
            success: false,
            message: 'Server error sending message',
            error: error.message
        });
    }
};

// @desc    Get Message Thread History for Conversation
// @route   GET /api/messages/:conversationId
// @access  Protected
exports.getMessages = async (req, res) => {
    try {
        const { conversationId } = req.params;

        const messages = await Message.findAll({
            where: { conversationId },
            order: [['createdAt', 'ASC']],
            include: [
                { model: User, as: 'sender', attributes: ['id', 'fullName', 'profilePicture'] },
                { model: User, as: 'receiver', attributes: ['id', 'fullName', 'profilePicture'] }
            ]
        });

        res.status(200).json({
            success: true,
            count: messages.length,
            data: messages
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching messages',
            error: error.message
        });
    }
};

// @desc    Get All Conversations for Current User
// @route   GET /api/conversations
// @access  Protected
exports.getConversations = async (req, res) => {
    try {
        let userId = req.user?.id;
        if (!userId) {
            const defaultUser = await User.findOne({ where: { role: 'Buyer' } });
            userId = defaultUser ? defaultUser.id : 1;
        }

        const conversations = await Conversation.findAll({
            where: {
                [Op.or]: [{ buyerId: userId }, { sellerId: userId }]
            },
            order: [
                ['isPinned', 'DESC'],
                ['updatedAt', 'DESC']
            ],
            include: [
                {
                    model: Product,
                    as: 'product',
                    include: [{ model: Category, as: 'category' }]
                },
                { model: User, as: 'buyer', attributes: ['id', 'fullName', 'profilePicture', 'role'] },
                { model: User, as: 'seller', attributes: ['id', 'fullName', 'profilePicture', 'role'] }
            ]
        });

        // Compute unread messages count per conversation
        const formatted = await Promise.all(conversations.map(async (conv) => {
            const unreadCount = await Message.count({
                where: {
                    conversationId: conv.id,
                    receiverId: userId,
                    isRead: false
                }
            });
            const convJson = conv.toJSON();
            convJson.unreadCount = unreadCount;
            return convJson;
        }));

        res.status(200).json({
            success: true,
            count: formatted.length,
            data: formatted
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching conversations',
            error: error.message
        });
    }
};

// @desc    Mark Messages as Read in Conversation
// @route   PUT /api/messages/read/:id
// @access  Protected
exports.markAsRead = async (req, res) => {
    try {
        let userId = req.user?.id || 1;
        const conversationId = req.params.id;

        await Message.update(
            { isRead: true },
            {
                where: {
                    conversationId,
                    receiverId: userId,
                    isRead: false
                }
            }
        );

        res.status(200).json({
            success: true,
            message: 'Messages marked as read'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error marking messages as read',
            error: error.message
        });
    }
};

// @desc    Edit Message
// @route   PUT /api/messages/:id
// @access  Protected
exports.editMessage = async (req, res) => {
    try {
        const msg = await Message.findByPk(req.params.id);
        if (!msg) {
            return res.status(404).json({
                success: false,
                message: `Message not found with id ${req.params.id}`
            });
        }

        const { message } = req.body;
        if (message) msg.message = message.trim();
        await msg.save();

        res.status(200).json({
            success: true,
            message: 'Message edited successfully',
            data: msg
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error editing message',
            error: error.message
        });
    }
};

// @desc    Delete Message
// @route   DELETE /api/messages/:id
// @access  Protected
exports.deleteMessage = async (req, res) => {
    try {
        const msg = await Message.findByPk(req.params.id);
        if (!msg) {
            return res.status(404).json({
                success: false,
                message: `Message not found with id ${req.params.id}`
            });
        }

        await msg.destroy();

        res.status(200).json({
            success: true,
            message: 'Message deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting message',
            error: error.message
        });
    }
};

// @desc    Delete Conversation
// @route   DELETE /api/conversations/:id
// @access  Protected
exports.deleteConversation = async (req, res) => {
    try {
        const conv = await Conversation.findByPk(req.params.id);
        if (!conv) {
            return res.status(404).json({
                success: false,
                message: `Conversation not found with id ${req.params.id}`
            });
        }

        await Message.destroy({ where: { conversationId: conv.id } });
        await conv.destroy();

        res.status(200).json({
            success: true,
            message: 'Conversation deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting conversation',
            error: error.message
        });
    }
};
