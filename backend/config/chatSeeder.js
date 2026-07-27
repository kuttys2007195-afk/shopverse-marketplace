const { Product, User, Conversation, Message } = require('../models');

const seedChatData = async () => {
    try {
        const conversationCount = await Conversation.count();
        if (conversationCount === 0) {
            let seller = await User.findOne({ where: { role: 'Seller' } });
            let buyer = await User.findOne({ where: { role: 'Buyer' } });

            if (!seller) {
                seller = await User.create({
                    fullName: 'Alex Morgan',
                    email: 'seller.alex@shopverse.com',
                    phoneNumber: '+91 98765 43210',
                    password: 'Password123!',
                    role: 'Seller'
                });
            }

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
                const sampleConv = await Conversation.create({
                    buyerId: buyer.id,
                    sellerId: seller.id,
                    productId: products[0].id,
                    lastMessage: 'Is the original invoice and Apple warranty included?',
                    isPinned: true
                });

                const sampleMessages = [
                    {
                        conversationId: sampleConv.id,
                        senderId: buyer.id,
                        receiverId: seller.id,
                        message: 'Hello Alex! I am interested in purchasing your iPhone 15 Pro Max.',
                        messageType: 'text',
                        isRead: true
                    },
                    {
                        conversationId: sampleConv.id,
                        senderId: seller.id,
                        receiverId: buyer.id,
                        message: 'Hi Rohan! Thanks for reaching out. Yes, it is brand new in sealed box.',
                        messageType: 'text',
                        isRead: true
                    },
                    {
                        conversationId: sampleConv.id,
                        senderId: buyer.id,
                        receiverId: seller.id,
                        message: 'Is the original invoice and Apple warranty included?',
                        messageType: 'text',
                        isRead: false
                    }
                ];

                await Message.bulkCreate(sampleMessages);
                console.log(`Sample conversation and chat messages (${sampleMessages.length}) seeded successfully.`);
            }
        }
    } catch (error) {
        console.error('Error seeding chat data:', error.message);
    }
};

module.exports = seedChatData;
