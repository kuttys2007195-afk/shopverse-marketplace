const { Product, User, Wishlist, Notification } = require('../models');

const seedBuyerData = async () => {
    try {
        const wishlistCount = await Wishlist.count();
        if (wishlistCount === 0) {
            let buyer = await User.findOne({ where: { role: 'Buyer' } });
            if (!buyer) {
                buyer = await User.create({
                    fullName: 'Rohan Sharma',
                    email: 'rohan.sharma@shopverse.com',
                    phoneNumber: '+91 98123 45678',
                    password: 'Password123!',
                    role: 'Buyer'
                });
            }

            const products = await Product.findAll();
            if (products.length > 0) {
                // Seed Wishlist items
                const sampleWishlist = [
                    { userId: buyer.id, productId: products[0].id },
                    { userId: buyer.id, productId: products[1] ? products[1].id : products[0].id },
                    { userId: buyer.id, productId: products[2] ? products[2].id : products[0].id }
                ];
                await Wishlist.bulkCreate(sampleWishlist);
                console.log(`Sample buyer wishlist items (${sampleWishlist.length}) seeded successfully.`);

                // Seed Notifications
                const sampleNotifications = [
                    {
                        userId: buyer.id,
                        title: 'Order Status Update',
                        message: 'Your order for iPhone 15 Pro Max has been shipped via Express Courier.',
                        type: 'OrderUpdate',
                        isRead: false
                    },
                    {
                        userId: buyer.id,
                        title: 'Price Drop Alert! 🎉',
                        message: 'MacBook Air M2 256GB dropped in price by ₹5,000!',
                        type: 'PriceDrop',
                        isRead: false
                    },
                    {
                        userId: buyer.id,
                        title: 'Product Back in Stock',
                        message: 'Sony WH-1000XM5 Wireless Headphones is back in stock.',
                        type: 'BackInStock',
                        isRead: true
                    },
                    {
                        userId: buyer.id,
                        title: 'Seller Message',
                        message: 'Alex Morgan replied: "Yes, invoice and Apple India warranty are included!"',
                        type: 'SellerMessage',
                        isRead: false
                    },
                    {
                        userId: buyer.id,
                        title: 'Counter Offer Received',
                        message: 'Seller countered your offer for ₹60,000 with ₹62,500.',
                        type: 'OfferResponse',
                        isRead: false
                    }
                ];
                await Notification.bulkCreate(sampleNotifications);
                console.log(`Sample buyer notifications (${sampleNotifications.length}) seeded successfully.`);
            }
        }
    } catch (error) {
        console.error('Error seeding buyer data:', error.message);
    }
};

module.exports = seedBuyerData;
