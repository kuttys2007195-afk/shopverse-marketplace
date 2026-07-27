const { DataTypes } = require('sequelize');

const createProductModel = (sequelize) => {
    return sequelize.define('Product', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        productName: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                notEmpty: { msg: 'Product name is required' },
                len: {
                    args: [3, 150],
                    msg: 'Product name must be between 3 and 150 characters'
                }
            }
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        brand: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: 'Generic'
        },
        price: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            validate: {
                isDecimal: { msg: 'Price must be a valid number' },
                min: { args: [0.01], msg: 'Price must be greater than ₹0' }
            }
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1,
            validate: {
                min: { args: [1], msg: 'Quantity must be at least 1' }
            }
        },
        categoryId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validate: {
                notEmpty: { msg: 'Category ID is required' }
            }
        },
        sellerId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validate: {
                notEmpty: { msg: 'Seller ID is required' }
            }
        },
        productCondition: {
            type: DataTypes.ENUM('New', 'Used'),
            allowNull: false,
            defaultValue: 'New'
        },
        state: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: 'Maharashtra'
        },
        city: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: 'Mumbai'
        },
        pincode: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: '400001'
        },
        location: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'Mumbai, MH',
            validate: {
                notEmpty: { msg: 'Location is required' }
            }
        },
        productImages: {
            type: DataTypes.TEXT,
            allowNull: true,
            defaultValue: '["https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80"]'
        },
        viewsCount: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        likesCount: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        status: {
            type: DataTypes.ENUM('Draft', 'Published', 'Available', 'Reserved', 'Sold'),
            allowNull: false,
            defaultValue: 'Published'
        }
    }, {
        timestamps: true,
        tableName: 'products'
    });
};

module.exports = createProductModel;
