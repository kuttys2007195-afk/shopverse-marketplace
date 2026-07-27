const { DataTypes } = require('sequelize');

const createReviewModel = (sequelize) => {
    return sequelize.define('Review', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        productId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        sellerId: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        rating: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validate: {
                min: 1,
                max: 5
            }
        },
        reviewTitle: {
            type: DataTypes.STRING,
            allowNull: true
        },
        reviewDescription: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        comment: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        reviewImages: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        isVerifiedPurchase: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        }
    }, {
        timestamps: true,
        tableName: 'reviews'
    });
};

module.exports = createReviewModel;
