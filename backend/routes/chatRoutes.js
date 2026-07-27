const express = require('express');
const router = express.Router();
const {
    sendMessage,
    getMessages,
    getConversations,
    markAsRead,
    editMessage,
    deleteMessage,
    deleteConversation
} = require('../controllers/chatController');

router.post('/messages', sendMessage);
router.get('/messages/:conversationId', getMessages);
router.get('/conversations', getConversations);
router.put('/messages/read/:id', markAsRead);
router.put('/messages/:id', editMessage);
router.delete('/messages/:id', deleteMessage);
router.delete('/conversations/:id', deleteConversation);

module.exports = router;
