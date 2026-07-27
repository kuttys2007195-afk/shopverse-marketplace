const { DataTypes } = require('sequelize');

const createCategoryModel = (sequelize) => {
    return sequelize.define('Category', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        categoryName: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: {
                args: true,
                msg: 'Category name must be unique'
            },
            validate: {
                notEmpty: { msg: 'Category name is required' },
                len: {
                    args: [2, 50],
                    msg: 'Category name must be between 2 and 50 characters'
                }
            }
        },
        categoryImage: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=500&auto=format&fit=crop&q=80'
        },
        productCount: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            validate: {
                min: 0
            }
        }
    }, {
        timestamps: true,
        tableName: 'categories'
    });
};

module.exports = createCategoryModel;
