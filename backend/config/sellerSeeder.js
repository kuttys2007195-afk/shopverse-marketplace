const { Product, User, Order, Offer } = require('../models');

const seedSellerData = async () => {
    try {
        // 1. Seed Required Production Test Admin Account
        let admin = await User.findOne({ where: { email: 'admin@shopverse.com' } });
        if (!admin) {
            admin = await User.create({
                fullName: 'ShopVerse Admin',
                email: 'admin@shopverse.com',
                phoneNumber: '+91 99999 00000',
                password: 'admin123',
                role: 'Admin'
            });
            console.log('Seeded Admin account: admin@shopverse.com / admin123');
        }

        // 2. Seed Required Production Test Seller Account
        let seller = await User.findOne({ where: { email: 'seller@shopverse.com' } });
        if (!seller) {
            seller = await User.create({
                fullName: 'Alex Merchant',
                email: 'seller@shopverse.com',
                phoneNumber: '+91 98765 43210',
                password: 'seller123',
                role: 'Seller'
            });
            console.log('Seeded Seller account: seller@shopverse.com / seller123');
        }

        // 3. Seed Required Production Test Buyer Account
        let buyer = await User.findOne({ where: { email: 'buyer@shopverse.com' } });
        if (!buyer) {
            buyer = await User.create({
                fullName: 'Rohan Shopper',
                email: 'buyer@shopverse.com',
                phoneNumber: '+91 98123 45678',
                password: 'buyer123',
                role: 'Buyer'
            });
            console.log('Seeded Buyer account: buyer@shopverse.com / buyer123');
        }

        let buyer2 = await User.findOne({ where: { email: 'priya.singh@shopverse.com' } });
        if (!buyer2) {
            buyer2 = await User.create({
                fullName: 'Priya Singh',
                email: 'priya.singh@shopverse.com',
                phoneNumber: '+91 97654 32109',
                password: 'Password123!',
                role: 'Buyer'
            });
        }

        const orderCount = await Order.count();
        if (orderCount === 0) {
            const products = await Product.findAll();
            if (products.length > 0) {
                // Seed Sample Orders
                const sampleOrders = [
                    {
                        productId: products[0].id,
                        buyerId: buyer.id,
                        sellerId: seller.id,
                        amount: products[0].price,
                        quantity: 1,
                        paymentStatus: 'Paid',
                        deliveryStatus: 'Delivered'
                    },
                    {
                        productId: products[1] ? products[1].id : products[0].id,
                        buyerId: buyer2.id,
                        sellerId: seller.id,
                        amount: products[1] ? products[1].price : products[0].price,
                        quantity: 1,
                        paymentStatus: 'Paid',
                        deliveryStatus: 'Shipped'
                    },
                    {
                        productId: products[3] ? products[3].id : products[0].id,
                        buyerId: buyer.id,
                        sellerId: seller.id,
                        amount: products[3] ? products[3].price : products[0].price,
                        quantity: 1,
                        paymentStatus: 'Paid',
                        deliveryStatus: 'Processing'
                    }
                ];

                await Order.bulkCreate(sampleOrders);
                console.log(`Sample seller orders (${sampleOrders.length}) seeded successfully.`);

                // Seed Sample Buyer Offers
                const sampleOffers = [
                    {
                        productId: products[0].id,
                        buyerId: buyer.id,
                        sellerId: seller.id,
                        offeredPrice: parseFloat(products[0].price) * 0.9,
                        status: 'Pending'
                    },
                    {
                        productId: products[2] ? products[2].id : products[0].id,
                        buyerId: buyer2.id,
                        sellerId: seller.id,
                        offeredPrice: parseFloat(products[2] ? products[2].price : products[0].price) * 0.85,
                        status: 'Pending'
                    },
                    {
                        productId: products[4] ? products[4].id : products[0].id,
                        buyerId: buyer.id,
                        sellerId: seller.id,
                        offeredPrice: parseFloat(products[4] ? products[4].price : products[0].price) * 0.92,
                        counterPrice: parseFloat(products[4] ? products[4].price : products[0].price) * 0.96,
                        status: 'Countered'
                    }
                ];

                await Offer.bulkCreate(sampleOffers);
                console.log(`Sample seller buyer offers (${sampleOffers.length}) seeded successfully.`);
            }
        }
    } catch (error) {
        console.error('Error seeding seller data:', error.message);
    }
};

module.exports = seedSellerData;
