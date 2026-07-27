const { Category } = require('../models');

const defaultCategories = [
    {
        categoryName: 'Mobiles',
        categoryImage: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80',
        productCount: 142
    },
    {
        categoryName: 'Electronics',
        categoryImage: 'https://images.unsplash.com/photo-1498049860654-af1a5c566876?w=600&auto=format&fit=crop&q=80',
        productCount: 98
    },
    {
        categoryName: 'Laptops',
        categoryImage: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&auto=format&fit=crop&q=80',
        productCount: 76
    },
    {
        categoryName: 'Fashion',
        categoryImage: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&auto=format&fit=crop&q=80',
        productCount: 215
    },
    {
        categoryName: 'Furniture',
        categoryImage: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&auto=format&fit=crop&q=80',
        productCount: 64
    },
    {
        categoryName: 'Vehicles',
        categoryImage: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=600&auto=format&fit=crop&q=80',
        productCount: 38
    },
    {
        categoryName: 'Books',
        categoryImage: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=600&auto=format&fit=crop&q=80',
        productCount: 180
    },
    {
        categoryName: 'Sports',
        categoryImage: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&auto=format&fit=crop&q=80',
        productCount: 110
    },
    {
        categoryName: 'Home Appliances',
        categoryImage: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&auto=format&fit=crop&q=80',
        productCount: 89
    },
    {
        categoryName: 'Others',
        categoryImage: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80',
        productCount: 45
    }
];

const seedCategories = async () => {
    try {
        const count = await Category.count();
        if (count === 0) {
            await Category.bulkCreate(defaultCategories);
            console.log('Default categories seeded successfully.');
        } else {
            for (const cat of defaultCategories) {
                const exists = await Category.findOne({ where: { categoryName: cat.categoryName } });
                if (!exists) {
                    await Category.create(cat);
                }
            }
        }
    } catch (error) {
        console.error('Error seeding categories:', error.message);
    }
};

module.exports = seedCategories;
