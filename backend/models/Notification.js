const { DataTypes } = require('sequelize');

const createNotificationModel = (sequelize) => {
    return sequelize.define('Notification', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        title: {
            type: DataTypes.STRING,
            allowNull: false
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        type: {
            type: DataTypes.ENUM(
                'NewProductAdded',
                'NewOfferReceived',
                'OfferAccepted',
                'OfferRejected',
                'CounterOfferReceived',
                'ProductReserved',
                'ProductSold',
                'NewMessage',
                'WishlistPriceDrop',
                'OrderConfirmed',
                'OrderCancelled',
                'SellerVerified',
                'ReviewReceived',
                'AdminAnnouncement',
                'OrderUpdate',
                'PriceDrop',
                'BackInStock',
                'SellerMessage',
                'OfferResponse'
            ),
            allowNull: false,
            defaultValue: 'AdminAnnouncement'
        },
        productId: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        isRead: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        }
    }, {
        timestamps: true,
        tableName: 'notifications'
    });
};

module.exports = createNotificationModel;
