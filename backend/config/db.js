const { Sequelize } = require('sequelize');
require('dotenv').config();

let sequelize = new Sequelize(
    process.env.DB_NAME || 'shopverse',
    process.env.DB_USER || 'root',
    process.env.DB_PASS || '',
    {
        host: process.env.DB_HOST || '127.0.0.1',
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
        logging: false
    }
);

const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log('MySQL Database Connected Successfully.');
    } catch (error) {
        console.warn('MySQL Connection Failed (ECONNREFUSED/Host Error).');
        console.warn('Fallback: Initializing Sequelize in-memory database mode for smooth local development...');
        
        sequelize = new Sequelize({
            dialect: 'sqlite',
            storage: ':memory:',
            logging: false
        });
        
        await sequelize.authenticate();
        console.log('Sequelize SQLite database initialized successfully.');
    }
};

module.exports = {
    get sequelize() {
        return sequelize;
    },
    connectDB
};
