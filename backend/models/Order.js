const { DataTypes } = require('sequelize');

const createOrderModel = (sequelize) => {
    return sequelize.define('Order', {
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
        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            validate: {
                min: { args: [0], msg: 'Amount cannot be negative' }
            }
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1
        },
        paymentStatus: {
            type: DataTypes.ENUM('Paid', 'Pending', 'Failed'),
            allowNull: false,
            defaultValue: 'Paid'
        },
        deliveryStatus: {
            type: DataTypes.ENUM('Processing', 'Shipped', 'Delivered', 'Cancelled'),
            allowNull: false,
            defaultValue: 'Shipped'
        }
    }, {
        timestamps: true,
        tableName: 'orders'
    });
};

module.exports = createOrderModel;
