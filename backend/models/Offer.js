const { DataTypes } = require('sequelize');

const createOfferModel = (sequelize) => {
    return sequelize.define('Offer', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        productId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        buyerId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        sellerId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        originalPrice: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0.00
        },
        offerPrice: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            validate: {
                min: { args: [1.00], msg: 'Offer price must be greater than ₹1' }
            }
        },
        offeredPrice: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
        },
        counterOffer: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
        },
        counterPrice: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        status: {
            type: DataTypes.ENUM('Pending', 'Accepted', 'Rejected', 'Countered', 'Reserved', 'Sold', 'Cancelled'),
            allowNull: false,
            defaultValue: 'Pending'
        }
    }, {
        timestamps: true,
        tableName: 'offers'
    });
};

module.exports = createOfferModel;
