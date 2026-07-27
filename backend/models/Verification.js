const { DataTypes } = require('sequelize');

const createVerificationModel = (sequelize) => {
    return sequelize.define('Verification', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        aadhaarImage: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        panImage: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        drivingLicenseImage: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        gstNumber: {
            type: DataTypes.STRING,
            allowNull: true
        },
        businessName: {
            type: DataTypes.STRING,
            allowNull: true
        },
        businessAddress: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        accountHolder: {
            type: DataTypes.STRING,
            allowNull: true
        },
        bankName: {
            type: DataTypes.STRING,
            allowNull: true
        },
        accountNumber: {
            type: DataTypes.STRING,
            allowNull: true
        },
        ifscCode: {
            type: DataTypes.STRING,
            allowNull: true
        },
        status: {
            type: DataTypes.ENUM('Not Verified', 'Pending', 'Verified', 'Rejected'),
            allowNull: false,
            defaultValue: 'Pending'
        },
        adminRemarks: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        submittedAt: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        },
        verifiedAt: {
            type: DataTypes.DATE,
            allowNull: true
        }
    }, {
        timestamps: true,
        tableName: 'verifications'
    });
};

module.exports = createVerificationModel;
