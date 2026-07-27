require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const db = require('./config/db');

const app = express();
const server = http.createServer(app);

// Socket.io Setup with Graceful Fallback
let io = null;
try {
    const { Server } = require('socket.io');
    io = new Server(server, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST', 'PUT', 'DELETE']
        }
    });

    io.on('connection', (socket) => {
        console.log('Real-Time Socket connected:', socket.id);

        socket.on('typing', (data) => {
            socket.broadcast.emit('typing', data);
        });

        socket.on('stop_typing', (data) => {
            socket.broadcast.emit('stop_typing', data);
        });

        socket.on('disconnect', () => {
            console.log('Socket disconnected:', socket.id);
        });
    });
    console.log('Socket.io server initialized successfully.');
} catch (err) {
    console.warn('Socket.io package not found, running in standard HTTP mode.');
}

app.set('socketio', io);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Fallback Route
app.get('/', (req, res) => {
    res.send('ShopVerse Backend Server is running...');
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    // 1. Authenticate & Connect Database
    await db.connectDB();

    // 2. Load routes & models AFTER DB connection is established
    const authRoutes = require('./routes/authRoutes');
    const userRoutes = require('./routes/userRoutes');
    const categoryRoutes = require('./routes/categoryRoutes');
    const productRoutes = require('./routes/productRoutes');
    const sellerRoutes = require('./routes/sellerRoutes');
    const buyerRoutes = require('./routes/buyerRoutes');
    const offerRoutes = require('./routes/offerRoutes');
    const chatRoutes = require('./routes/chatRoutes');
    const notificationRoutes = require('./routes/notificationRoutes');
    const verificationRoutes = require('./routes/verificationRoutes');
    const reviewRoutes = require('./routes/reviewRoutes');
    const reportRoutes = require('./routes/reportRoutes');
    const adminRoutes = require('./routes/adminRoutes');

    const seedCategories = require('./config/categorySeeder');
    const seedProducts = require('./config/productSeeder');
    const seedReviews = require('./config/reviewSeeder');
    const seedSellerData = require('./config/sellerSeeder');
    const seedBuyerData = require('./config/buyerSeeder');
    const seedChatData = require('./config/chatSeeder');

    // Register Routes
    app.use('/api/auth', authRoutes);
    app.use('/api/profile', userRoutes);
    app.use('/api/categories', categoryRoutes);
    app.use('/api/products', productRoutes);
    app.use('/api/seller', sellerRoutes);
    app.use('/api/offers', offerRoutes);
    app.use('/api/notifications', notificationRoutes);
    app.use('/api/verification', verificationRoutes);
    app.use('/api/reviews', reviewRoutes);
    app.use('/api/reports', reportRoutes);
    app.use('/api/admin', adminRoutes);
    app.use('/api', chatRoutes);
    app.use('/api', buyerRoutes);

    // Error Handling Middleware
    app.use((err, req, res, next) => {
        console.error(err);
        res.status(500).json({
            success: false,
            message: err.message,
            stack: process.env.NODE_ENV === 'production' ? null : err.stack
        });
    });

    // 3. Sync models to create tables automatically & seed initial data
    try {
        await db.sequelize.sync({ alter: true });
        console.log('Setup complete: DB synchronized successfully.');

        // Seed initial default categories, products, reviews, seller data, buyer data, and chat data
        await seedCategories();
        await seedProducts();
        await seedReviews();
        await seedSellerData();
        await seedBuyerData();
        await seedChatData();
    } catch (syncError) {
        console.error('Database Sync Error:', syncError.message);
    }

    // 4. Start HTTP Server
    server.listen(PORT, () => {
        console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });
};

startServer();
