const { DataTypes } = require('sequelize');

const createWishlistModel = (sequelize) => {
    return sequelize.define('Wishlist', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        productId: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    }, {
        timestamps: true,
        tableName: 'wishlists'
    });
};

module.exports = createWishlistModel;
