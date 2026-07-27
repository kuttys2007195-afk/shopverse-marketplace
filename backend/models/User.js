const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

const createUserModel = (sequelize) => {
    const User = sequelize.define('User', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        fullName: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                notEmpty: { msg: 'Please add a full name' }
            }
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: {
                args: true,
                msg: 'Email address already in use'
            },
            validate: {
                isEmail: { msg: 'Please add a valid email' }
            }
        },
        phoneNumber: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                notEmpty: { msg: 'Please add a phone number' }
            }
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                len: {
                    args: [8, 100],
                    msg: 'Password must be at least 8 characters'
                }
            }
        },
        profilePicture: {
            type: DataTypes.STRING,
            defaultValue: 'default-avatar.png'
        },
        isVerified: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        role: {
            type: DataTypes.ENUM('Buyer', 'Seller', 'Admin'),
            defaultValue: 'Buyer'
        }
    }, {
        timestamps: true,
        tableName: 'users',
        hooks: {
            beforeCreate: async (user) => {
                if (user.password) {
                    const salt = await bcrypt.genSalt(10);
                    user.password = await bcrypt.hash(user.password, salt);
                }
            },
            beforeUpdate: async (user) => {
                if (user.changed('password')) {
                    const salt = await bcrypt.genSalt(10);
                    user.password = await bcrypt.hash(user.password, salt);
                }
            }
        }
    });

    User.prototype.matchPassword = async function (enteredPassword) {
        return await bcrypt.compare(enteredPassword, this.password);
    };

    return User;
};

// Proxy fallback to allow both factory usage (in models/index.js) and direct model usage
const userProxy = new Proxy(createUserModel, {
    get(target, prop) {
        if (prop in target) {
            return target[prop];
        }
        try {
            const initializedUser = require('./index').User;
            if (initializedUser && prop in initializedUser) {
                const value = initializedUser[prop];
                return typeof value === 'function' ? value.bind(initializedUser) : value;
            }
        } catch (e) {}
        return target[prop];
    }
});

module.exports = userProxy;
