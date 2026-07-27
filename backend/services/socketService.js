// Socket.io Real-Time Notification & Event Helper Service

const emitNotification = (io, userId, notificationData) => {
    if (!io) return;
    io.emit('new_notification', {
        userId,
        notification: notificationData
    });
};

const emitChatMessage = (io, conversationId, messageData) => {
    if (!io) return;
    io.emit('receive_message', {
        conversationId,
        message: messageData
    });
};

const emitOfferUpdate = (io, offerData) => {
    if (!io) return;
    io.emit('offer_status_update', offerData);
};

module.exports = {
    emitNotification,
    emitChatMessage,
    emitOfferUpdate
};
