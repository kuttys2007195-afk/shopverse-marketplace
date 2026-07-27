const { Product, Category, User, Review } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all products with filtering, search, sorting, and pagination
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
    try {
        const {
            search,
            keyword,
            q,
            categoryId,
            category,
            minPrice,
            maxPrice,
            productCondition,
            condition,
            location,
            state,
            city,
            status,
            sort,
            page = 1,
            limit = 12
        } = req.query;

        let whereConditions = {};

        // Keyword Search across productName, description, brand
        const searchTerm = search || keyword || q;
        if (searchTerm && searchTerm.trim() !== '') {
            const query = `%${searchTerm.trim()}%`;
            whereConditions[Op.or] = [
                { productName: { [Op.like]: query } },
                { description: { [Op.like]: query } },
                { brand: { [Op.like]: query } }
            ];
        }

        // Category Filter
        const selectedCat = categoryId || category;
        if (selectedCat && selectedCat !== 'all') {
            whereConditions.categoryId = selectedCat;
        }

        // Price Range Filter
        if (minPrice || maxPrice) {
            whereConditions.price = {};
            if (minPrice) whereConditions.price[Op.gte] = parseFloat(minPrice);
            if (maxPrice) whereConditions.price[Op.lte] = parseFloat(maxPrice);
        }

        // Condition Filter
        const selectedCond = productCondition || condition;
        if (selectedCond && selectedCond !== 'all') {
            whereConditions.productCondition = selectedCond;
        }

        // Location / State / City Filter
        if (state && state.trim() !== '' && state !== 'all') {
            whereConditions.state = { [Op.like]: `%${state.trim()}%` };
        }
        if (city && city.trim() !== '' && city !== 'all') {
            whereConditions.city = { [Op.like]: `%${city.trim()}%` };
        }
        if (location && location.trim() !== '' && location !== 'all') {
            whereConditions.location = { [Op.like]: `%${location.trim()}%` };
        }

        // Status Filter
        if (status && status !== 'all') {
            whereConditions.status = status;
        }

        // Sorting Logic
        let orderClause = [['createdAt', 'DESC']];
        if (sort === 'price-asc' || sort === 'price_low') {
            orderClause = [['price', 'ASC']];
        } else if (sort === 'price-desc' || sort === 'price_high') {
            orderClause = [['price', 'DESC']];
        } else if (sort === 'oldest') {
            orderClause = [['createdAt', 'ASC']];
        } else if (sort === 'popular' || sort === 'rating') {
            orderClause = [['viewsCount', 'DESC'], ['likesCount', 'DESC']];
        }

        const pageNum = Math.max(1, parseInt(page, 10));
        const limitNum = Math.max(1, parseInt(limit, 10));
        const offsetNum = (pageNum - 1) * limitNum;

        const { count, rows: products } = await Product.findAndCountAll({
            where: whereConditions,
            order: orderClause,
            limit: limitNum,
            offset: offsetNum,
            include: [
                {
                    model: Category,
                    as: 'category',
                    attributes: ['id', 'categoryName', 'categoryImage']
                },
                {
                    model: User,
                    as: 'seller',
                    attributes: ['id', 'fullName', 'email', 'profilePicture', 'role']
                }
            ]
        });

        const totalPages = Math.ceil(count / limitNum) || 1;

        res.status(200).json({
            success: true,
            total: count,
            totalPages,
            currentPage: pageNum,
            count: products.length,
            data: products
        });
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve products',
            error: error.message
        });
    }
};

// @desc    Search Products endpoint
// @route   GET /api/products/search
// @access  Public
exports.searchProducts = exports.getProducts;

// @desc    Get single product by ID with full details, reviews, average rating & similar products
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res) => {
    try {
        const productId = req.params.id;

        const product = await Product.findByPk(productId, {
            include: [
                {
                    model: Category,
                    as: 'category',
                    attributes: ['id', 'categoryName', 'categoryImage']
                },
                {
                    model: User,
                    as: 'seller',
                    attributes: ['id', 'fullName', 'email', 'phoneNumber', 'profilePicture', 'role', 'createdAt']
                },
                {
                    model: Review,
                    as: 'reviews',
                    include: [
                        {
                            model: User,
                            as: 'user',
                            attributes: ['id', 'fullName', 'profilePicture']
                        }
                    ]
                }
            ]
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: `Product not found with id ${productId}`
            });
        }

        product.increment('viewsCount');

        const reviews = product.reviews || [];
        const reviewCount = reviews.length;
        let averageRating = 0;
        if (reviewCount > 0) {
            const sum = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
            averageRating = parseFloat((sum / reviewCount).toFixed(1));
        } else {
            averageRating = 4.8;
        }

        const similarProducts = await Product.findAll({
            where: {
                categoryId: product.categoryId,
                id: { [Op.ne]: product.id }
            },
            limit: 4,
            include: [
                {
                    model: Category,
                    as: 'category',
                    attributes: ['id', 'categoryName']
                },
                {
                    model: User,
                    as: 'seller',
                    attributes: ['id', 'fullName', 'profilePicture']
                }
            ]
        });

        const productData = product.toJSON();
        productData.averageRating = averageRating;
        productData.reviewCount = reviewCount;
        productData.similarProducts = similarProducts;

        res.status(200).json({
            success: true,
            data: productData
        });
    } catch (error) {
        console.error('Error fetching product by ID:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching product details',
            error: error.message
        });
    }
};

// @desc    Add review for a product
// @route   POST /api/products/:id/reviews
// @access  Public / Buyer
exports.addReview = async (req, res) => {
    try {
        const productId = req.params.id;
        const { rating, comment, userId } = req.body;

        const product = await Product.findByPk(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: `Product not found with id ${productId}`
            });
        }

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be a number between 1 and 5'
            });
        }

        let buyerId = userId;
        if (!buyerId) {
            let buyer = await User.findOne({ where: { role: 'Buyer' } });
            buyerId = buyer ? buyer.id : 1;
        }

        const review = await Review.create({
            productId: parseInt(productId, 10),
            userId: parseInt(buyerId, 10),
            rating: parseInt(rating, 10),
            comment: comment ? comment.trim() : ''
        });

        const createdReview = await Review.findByPk(review.id, {
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'fullName', 'profilePicture']
                }
            ]
        });

        res.status(201).json({
            success: true,
            message: 'Review added successfully',
            data: createdReview
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error posting review',
            error: error.message
        });
    }
};

// @desc    Create a new product (Seller Add Product)
// @route   POST /api/products
// @access  Protected / Seller
exports.createProduct = async (req, res) => {
    try {
        const {
            productName,
            description,
            price,
            categoryId,
            sellerId,
            brand,
            quantity,
            productCondition,
            state,
            city,
            pincode,
            location,
            productImages,
            imageUrls,
            status
        } = req.body;

        // Validation
        if (!productName || productName.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Product name is required'
            });
        }

        const parsedPrice = parseFloat(price);
        if (isNaN(parsedPrice) || parsedPrice <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Price must be greater than ₹0'
            });
        }

        if (!categoryId) {
            return res.status(400).json({
                success: false,
                message: 'Category selection is required'
            });
        }

        const categoryExists = await Category.findByPk(categoryId);
        if (!categoryExists) {
            return res.status(400).json({
                success: false,
                message: `Selected Category (ID: ${categoryId}) does not exist`
            });
        }

        // Determine Seller ID
        let activeSellerId = req.user?.id || sellerId;
        if (!activeSellerId) {
            const defaultSeller = await User.findOne({ where: { role: 'Seller' } });
            activeSellerId = defaultSeller ? defaultSeller.id : 1;
        }

        // Format Image URLs
        let imagesArray = [];
        if (Array.isArray(productImages)) {
            imagesArray = productImages;
        } else if (Array.isArray(imageUrls)) {
            imagesArray = imageUrls;
        } else if (typeof productImages === 'string' && productImages.trim() !== '') {
            imagesArray = [productImages.trim()];
        } else if (typeof imageUrls === 'string' && imageUrls.trim() !== '') {
            imagesArray = [imageUrls.trim()];
        }

        if (imagesArray.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please upload at least one product image'
            });
        }

        // Construct Location string if city & state provided
        let computedLocation = location;
        if (city && state) {
            computedLocation = `${city.trim()}, ${state.trim()}`;
        } else if (city) {
            computedLocation = city.trim();
        } else if (!computedLocation) {
            computedLocation = 'Mumbai, MH';
        }

        const product = await Product.create({
            productName: productName.trim(),
            description: description ? description.trim() : '',
            brand: brand ? brand.trim() : 'Generic',
            price: parsedPrice,
            quantity: quantity ? Math.max(1, parseInt(quantity, 10)) : 1,
            categoryId: parseInt(categoryId, 10),
            sellerId: parseInt(activeSellerId, 10),
            productCondition: productCondition || 'New',
            state: state ? state.trim() : 'Maharashtra',
            city: city ? city.trim() : 'Mumbai',
            pincode: pincode ? pincode.trim() : '400001',
            location: computedLocation,
            productImages: JSON.stringify(imagesArray),
            status: status || 'Published'
        });

        // Increment Category count if Published
        if (status !== 'Draft') {
            await categoryExists.increment('productCount');
        }

        // Fetch created product with associations
        const fullProduct = await Product.findByPk(product.id, {
            include: [
                {
                    model: Category,
                    as: 'category',
                    attributes: ['id', 'categoryName', 'categoryImage']
                },
                {
                    model: User,
                    as: 'seller',
                    attributes: ['id', 'fullName', 'email', 'profilePicture', 'role']
                }
            ]
        });

        res.status(201).json({
            success: true,
            message: status === 'Draft' ? 'Product saved as draft' : 'Product published successfully!',
            data: fullProduct
        });
    } catch (error) {
        console.error('Error creating product:', error);
        if (error.name === 'SequelizeValidationError') {
            const messages = error.errors.map(e => e.message);
            return res.status(400).json({
                success: false,
                message: messages.join(', ')
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error while creating product',
            error: error.message
        });
    }
};

// @desc    Update product details
// @route   PUT /api/products/:id
// @access  Public / Seller
exports.updateProduct = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: `Product not found with id ${req.params.id}`
            });
        }

        const {
            productName,
            description,
            price,
            categoryId,
            brand,
            quantity,
            productCondition,
            state,
            city,
            pincode,
            location,
            productImages,
            status
        } = req.body;

        if (productName) product.productName = productName.trim();
        if (description !== undefined) product.description = description;
        if (brand !== undefined) product.brand = brand.trim();
        if (price !== undefined) product.price = parseFloat(price);
        if (quantity !== undefined) product.quantity = parseInt(quantity, 10);
        if (categoryId !== undefined) product.categoryId = parseInt(categoryId, 10);
        if (productCondition !== undefined) product.productCondition = productCondition;
        if (state !== undefined) product.state = state.trim();
        if (city !== undefined) product.city = city.trim();
        if (pincode !== undefined) product.pincode = pincode.trim();
        if (location !== undefined) product.location = location.trim();
        if (status !== undefined) product.status = status;

        if (productImages !== undefined) {
            product.productImages = Array.isArray(productImages) ? JSON.stringify(productImages) : productImages;
        }

        await product.save();

        res.status(200).json({
            success: true,
            message: 'Product updated successfully',
            data: product
        });
    } catch (error) {
        if (error.name === 'SequelizeValidationError') {
            const messages = error.errors.map(e => e.message);
            return res.status(400).json({
                success: false,
                message: messages.join(', ')
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error updating product',
            error: error.message
        });
    }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Public / Seller
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: `Product not found with id ${req.params.id}`
            });
        }

        const categoryId = product.categoryId;
        await product.destroy();

        if (categoryId) {
            const category = await Category.findByPk(categoryId);
            if (category && category.productCount > 0) {
                await category.decrement('productCount');
            }
        }

        res.status(200).json({
            success: true,
            message: 'Product deleted successfully',
            data: { id: req.params.id }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error deleting product',
            error: error.message
        });
    }
};
