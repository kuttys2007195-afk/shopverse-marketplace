const { DataTypes } = require('sequelize');

const createReportModel = (sequelize) => {
    return sequelize.define('Report', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        productId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        reportedBy: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        reason: {
            type: DataTypes.ENUM(
                'Fake Product',
                'Duplicate Listing',
                'Wrong Category',
                'Inappropriate Content',
                'Scam or Fraud',
                'Incorrect Information',
                'Other'
            ),
            allowNull: false
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        status: {
            type: DataTypes.ENUM('Pending', 'Reviewed', 'Resolved', 'Ignored'),
            allowNull: false,
            defaultValue: 'Pending'
        }
    }, {
        timestamps: true,
        tableName: 'reports'
    });
};

module.exports = createReportModel;
