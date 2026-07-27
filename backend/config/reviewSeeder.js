const { Product, User, Review } = require('../models');

const seedReviews = async () => {
    try {
        const count = await Review.count();
        if (count === 0) {
            // Fetch products and users
            const products = await Product.findAll();
            let reviewer = await User.findOne({ where: { email: 'buyer.john@shopverse.com' } });
            if (!reviewer) {
                reviewer = await User.create({
                    fullName: 'Rohan Sharma',
                    email: 'buyer.john@shopverse.com',
                    phoneNumber: '+91 98123 45678',
                    password: 'Password123!',
                    role: 'Buyer'
                });
            }

            let reviewer2 = await User.findOne({ where: { email: 'priya.singh@shopverse.com' } });
            if (!reviewer2) {
                reviewer2 = await User.create({
                    fullName: 'Priya Singh',
                    email: 'priya.singh@shopverse.com',
                    phoneNumber: '+91 97654 32109',
                    password: 'Password123!',
                    role: 'Buyer'
                });
            }

            if (products.length > 0) {
                const sampleReviews = [];
                const comments = [
                    { rating: 5, comment: 'Exceptional quality! Exactly as described. Delivery was quick and packaging was pristine.' },
                    { rating: 5, comment: 'Great seller, genuine product with all accessories. Highly recommended!' },
                    { rating: 4, comment: 'Product works great! Slight cosmetic mark on box but otherwise in flawless condition.' },
                    { rating: 5, comment: 'Super fast response from seller. Very smooth purchase experience.' }
                ];

                for (let i = 0; i < Math.min(products.length, 10); i++) {
                    const prod = products[i];
                    sampleReviews.push({
                        productId: prod.id,
                        userId: reviewer.id,
                        rating: comments[i % 4].rating,
                        comment: comments[i % 4].comment
                    });
                    sampleReviews.push({
                        productId: prod.id,
                        userId: reviewer2.id,
                        rating: 5,
                        comment: 'Outstanding value for money. Would definitely buy again!'
                    });
                }

                await Review.bulkCreate(sampleReviews);
                console.log(`Default reviews (${sampleReviews.length}) seeded successfully.`);
            }
        }
    } catch (error) {
        console.error('Error seeding reviews:', error.message);
    }
};

module.exports = seedReviews;
