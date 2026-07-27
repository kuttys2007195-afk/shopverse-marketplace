const { DataTypes } = require('sequelize');

const createMessageModel = (sequelize) => {
    return sequelize.define('Message', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        conversationId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        senderId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        receiverId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        messageType: {
            type: DataTypes.ENUM('text', 'image', 'product', 'offer'),
            allowNull: false,
            defaultValue: 'text'
        },
        image: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        isRead: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        replyToId: {
            type: DataTypes.INTEGER,
            allowNull: true
        }
    }, {
        timestamps: true,
        tableName: 'messages'
    });
};

module.exports = createMessageModel;
