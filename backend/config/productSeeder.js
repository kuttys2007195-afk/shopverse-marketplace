const { Category, User, Product } = require('../models');

const seedProducts = async () => {
    try {
        // 1. Ensure at least one seller user exists
        let defaultSeller = await User.findOne({ where: { role: 'Seller' } });
        if (!defaultSeller) {
            defaultSeller = await User.create({
                fullName: 'Alex Morgan',
                email: 'seller.alex@shopverse.com',
                phoneNumber: '+91 98765 43210',
                password: 'Password123!',
                role: 'Seller'
            });
            console.log('Default seller created for product seeding.');
        }

        // 2. Fetch categories map
        const categories = await Category.findAll();
        if (categories.length === 0) {
            console.log('No categories found to link products. Skipping product seeding.');
            return;
        }

        const catMap = {};
        categories.forEach(c => {
            catMap[c.categoryName] = c.id;
        });

        const sampleProducts = [
            {
                productName: 'iPhone 15 Pro Max 256GB - Natural Titanium',
                description: 'Brand new unopened iPhone 15 Pro Max with A17 Pro chip, Grade 5 Titanium design, and 48MP main camera system. Full Apple India warranty included.',
                price: 134900.00,
                categoryName: 'Mobiles',
                productCondition: 'New',
                location: 'Mumbai, MH',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 245,
                likesCount: 38
            },
            {
                productName: 'Samsung Galaxy S24 Ultra 512GB',
                description: 'Samsung Galaxy S24 Ultra with Galaxy AI features, Built-in S Pen, Titanium frame, and 200MP camera.',
                price: 129999.00,
                categoryName: 'Mobiles',
                productCondition: 'New',
                location: 'Bengaluru, KA',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 189,
                likesCount: 29
            },
            {
                productName: 'Google Pixel 8 Pro 128GB - Bay Blue',
                description: 'Gently used Google Pixel 8 Pro in Bay Blue. Comes with original box, cable, and protective case.',
                price: 65999.00,
                categoryName: 'Mobiles',
                productCondition: 'Used',
                location: 'Delhi, DL',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 120,
                likesCount: 14
            },
            {
                productName: 'Sony WH-1000XM5 Wireless Headphones',
                description: 'Industry-leading noise canceling headphones with two processors and 8 microphones for unparalleled sound quality.',
                price: 26990.00,
                categoryName: 'Electronics',
                productCondition: 'New',
                location: 'Hyderabad, TS',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 310,
                likesCount: 52
            },
            {
                productName: 'Apple Watch Ultra 2 GPS + Cellular',
                description: 'Rugged 49mm Titanium case with brightest Apple display, S9 SiP, and up to 36 hours battery life.',
                price: 89900.00,
                categoryName: 'Electronics',
                productCondition: 'New',
                location: 'Chennai, TN',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 175,
                likesCount: 22
            },
            {
                productName: 'MacBook Pro 16-inch M3 Max 36GB RAM',
                description: 'Apple MacBook Pro 16" Liquid Retina XDR display, M3 Max chip with 14-core CPU and 30-core GPU, 1TB SSD.',
                price: 349900.00,
                categoryName: 'Laptops',
                productCondition: 'New',
                location: 'Bengaluru, KA',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 420,
                likesCount: 78
            },
            {
                productName: 'Dell XPS 15 Touchscreen i9 32GB',
                description: 'Pre-owned Dell XPS 15 9530 laptop featuring 13th Gen Intel Core i9, 32GB RAM, 1TB SSD, and NVIDIA RTX 4060 GPU.',
                price: 145000.00,
                categoryName: 'Laptops',
                productCondition: 'Used',
                location: 'Pune, MH',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 160,
                likesCount: 18
            },
            {
                productName: 'Nike Air Jordan 1 Retro High OG',
                description: 'Authentic Deadstock Nike Air Jordan 1s in original box with extra laces. Size 10 US / 9 UK.',
                price: 16995.00,
                categoryName: 'Fashion',
                productCondition: 'New',
                location: 'Mumbai, MH',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 512,
                likesCount: 94
            },
            {
                productName: 'Vintage Denim Jacket - Medium',
                description: 'Classic 90s vintage washed blue denim jacket in excellent pre-loved condition.',
                price: 2499.00,
                categoryName: 'Fashion',
                productCondition: 'Used',
                location: 'Kolkata, WB',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 95,
                likesCount: 11
            },
            {
                productName: 'Modern Leather Sectional Sofa',
                description: 'Contemporary L-shaped Genuine Grain Leather Sofa in Mocha Brown with adjustable headrests.',
                price: 65000.00,
                categoryName: 'Furniture',
                productCondition: 'New',
                location: 'Gurugram, HR',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 280,
                likesCount: 45
            },
            {
                productName: 'Ergonomic Mesh Office Chair',
                description: 'High-back mesh computer desk chair with lumbar support, 3D armrests, and recline function.',
                price: 12500.00,
                categoryName: 'Furniture',
                productCondition: 'Used',
                location: 'Noida, UP',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1580481072645-022f9a6d1270?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 140,
                likesCount: 15
            },
            {
                productName: 'Ather 450X Gen 3 Electric Scooter',
                description: 'Single owner 2023 Ather 450X Gen 3 with Warp mode, 7-inch TFT display, 105 km real-world range, and fast charger included.',
                price: 115000.00,
                categoryName: 'Vehicles',
                productCondition: 'Used',
                location: 'Bengaluru, KA',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 650,
                likesCount: 130
            },
            {
                productName: 'Clean Code: A Handbook of Agile Software Craftsmanship',
                description: 'Paperback edition by Robert C. Martin. Must-read handbook for software engineers.',
                price: 1499.00,
                categoryName: 'Books',
                productCondition: 'New',
                location: 'Delhi, DL',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 210,
                likesCount: 34
            },
            {
                productName: 'Decathlon Exercise Spinning Bike',
                description: 'Heavy duty indoor cycling exercise bike with magnetic resistance and digital monitor.',
                price: 24999.00,
                categoryName: 'Sports',
                productCondition: 'Used',
                location: 'Ahmedabad, GJ',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 190,
                likesCount: 26
            },
            {
                productName: 'Dyson V15 Detect Cordless Vacuum',
                description: 'Intelligent cordless vacuum with laser illumination that reveals invisible dust on hard floors.',
                price: 55900.00,
                categoryName: 'Home Appliances',
                productCondition: 'New',
                location: 'Mumbai, MH',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1558317374-067fb5f30001?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 230,
                likesCount: 40
            },
            {
                productName: 'DJI Mini 4 Pro Drone Fly More Combo',
                description: 'Under 249g lightweight camera drone with 4K/60fps HDR video, omnidirectional obstacle sensing, and 3 batteries.',
                price: 79990.00,
                categoryName: 'Others',
                productCondition: 'New',
                location: 'Chandigarh, PB',
                productImages: JSON.stringify([
                    'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?w=800&auto=format&fit=crop&q=80'
                ]),
                viewsCount: 380,
                likesCount: 65
            }
        ];

        const productsToInsert = sampleProducts.map(prod => {
            const categoryId = catMap[prod.categoryName] || categories[0].id;
            const { categoryName, ...rest } = prod;
            return {
                ...rest,
                categoryId,
                sellerId: defaultSeller.id
            };
        });

        // Clear existing old products to ensure clean update to Indian Rupee prices
        await Product.destroy({ where: {} });
        await Product.bulkCreate(productsToInsert);
        console.log(`Products table re-seeded successfully with Indian Rupee (₹) prices (${productsToInsert.length} items).`);
    } catch (error) {
        console.error('Error seeding products:', error.message);
    }
};

module.exports = seedProducts;
