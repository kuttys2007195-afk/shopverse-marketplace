const { Product, Category, User, Order, Wishlist, Notification } = require('../models');
const { Op } = require('sequelize');

// @desc    Get Buyer Dashboard Overview & Metrics
// @route   GET /api/buyer/dashboard
// @access  Protected / Buyer
exports.getBuyerDashboard = async (req, res) => {
    try {
        let buyerId = req.user?.id;
        if (!buyerId) {
            const buyer = await User.findOne({ where: { role: 'Buyer' } });
            buyerId = buyer ? buyer.id : 1;
        }

        const buyerUser = await User.findByPk(buyerId, {
            attributes: ['id', 'fullName', 'email', 'phoneNumber', 'profilePicture', 'role', 'createdAt']
        });

        // 1. Orders Metrics
        const orders = await Order.findAll({ where: { buyerId } });
        const totalOrders = orders.length;
        const totalPurchases = orders
            .filter(o => o.paymentStatus === 'Paid')
            .reduce((acc, o) => acc + parseFloat(o.amount || 0), 0);
        const pendingOrders = orders.filter(o => o.deliveryStatus !== 'Delivered').length;
        const completedOrders = orders.filter(o => o.deliveryStatus === 'Delivered').length;

        // 2. Wishlist Metrics
        const wishlistItems = await Wishlist.findAll({ where: { userId: buyerId } });
        const wishlistCount = wishlistItems.length;

        // 3. Notifications Count
        const notificationsCount = await Notification.count({ where: { userId: buyerId, isRead: false } });

        // 4. Recently Viewed Products
        const recentProducts = await Product.findAll({
            limit: 4,
            order: [['updatedAt', 'DESC']],
            include: [{ model: Category, as: 'category' }]
        });

        res.status(200).json({
            success: true,
            data: {
                buyer: buyerUser,
                metrics: {
                    totalOrders,
                    totalPurchases,
                    wishlistCount,
                    pendingOrders,
                    completedOrders,
                    savedProducts: wishlistCount,
                    recentlyViewedCount: recentProducts.length,
                    notificationsCount
                }
            }
        });
    } catch (error) {
        console.error('Error fetching buyer dashboard:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching buyer dashboard metrics',
            error: error.message
        });
    }
};

// @desc    Get Buyer Orders List
// @route   GET /api/orders
// @access  Protected / Buyer
exports.getBuyerOrders = async (req, res) => {
    try {
        let buyerId = req.user?.id;
        if (!buyerId) {
            const buyer = await User.findOne({ where: { role: 'Buyer' } });
            buyerId = buyer ? buyer.id : 1;
        }

        const orders = await Order.findAll({
            where: { buyerId },
            order: [['createdAt', 'DESC']],
            include: [
                {
                    model: Product,
                    as: 'product',
                    include: [{ model: Category, as: 'category' }]
                },
                {
                    model: User,
                    as: 'seller',
                    attributes: ['id', 'fullName', 'email', 'profilePicture']
                }
            ]
        });

        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching buyer orders',
            error: error.message
        });
    }
};

// @desc    Get Single Order Details by ID
// @route   GET /api/orders/:id
// @access  Protected / Buyer
exports.getBuyerOrderById = async (req, res) => {
    try {
        const order = await Order.findByPk(req.params.id, {
            include: [
                {
                    model: Product,
                    as: 'product',
                    include: [{ model: Category, as: 'category' }]
                },
                {
                    model: User,
                    as: 'seller',
                    attributes: ['id', 'fullName', 'email', 'phoneNumber', 'profilePicture']
                }
            ]
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: `Order not found with id ${req.params.id}`
            });
        }

        res.status(200).json({
            success: true,
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching order details',
            error: error.message
        });
    }
};

// @desc    Add Product to Wishlist (with Duplicate Check)
// @route   POST /api/wishlist
// @access  Protected / Buyer
exports.addToWishlist = async (req, res) => {
    try {
        let buyerId = req.user?.id;
        if (!buyerId) {
            const buyer = await User.findOne({ where: { role: 'Buyer' } });
            buyerId = buyer ? buyer.id : 1;
        }

        const { productId } = req.body;
        if (!productId) {
            return res.status(400).json({
                success: false,
                message: 'Product ID is required'
            });
        }

        const product = await Product.findByPk(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: `Product with ID ${productId} not found`
            });
        }

        // Check for duplicate wishlist entry
        const existingWishlist = await Wishlist.findOne({
            where: {
                userId: buyerId,
                productId: parseInt(productId, 10)
            }
        });

        if (existingWishlist) {
            return res.status(400).json({
                success: false,
                message: 'Product is already in your wishlist!'
            });
        }

        const wishlistEntry = await Wishlist.create({
            userId: buyerId,
            productId: parseInt(productId, 10)
        });

        res.status(201).json({
            success: true,
            message: 'Product added to wishlist successfully',
            data: wishlistEntry
        });
    } catch (error) {
        console.error('Error adding to wishlist:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add product to wishlist',
            error: error.message
        });
    }
};

// @desc    Get Buyer Wishlist with Search, Category Filter, and Sorting
// @route   GET /api/wishlist
// @access  Protected / Buyer
exports.getBuyerWishlist = async (req, res) => {
    try {
        let buyerId = req.user?.id;
        if (!buyerId) {
            const buyer = await User.findOne({ where: { role: 'Buyer' } });
            buyerId = buyer ? buyer.id : 1;
        }

        const { search, categoryId, sort } = req.query;

        let productWhere = {};
        if (search && search.trim() !== '') {
            productWhere.productName = { [Op.like]: `%${search.trim()}%` };
        }
        if (categoryId && categoryId !== 'all') {
            productWhere.categoryId = categoryId;
        }

        const wishlist = await Wishlist.findAll({
            where: { userId: buyerId },
            order: [['createdAt', 'DESC']],
            include: [
                {
                    model: Product,
                    as: 'product',
                    where: Object.keys(productWhere).length > 0 ? productWhere : undefined,
                    include: [
                        { model: Category, as: 'category' },
                        { model: User, as: 'seller', attributes: ['id', 'fullName', 'profilePicture'] }
                    ]
                }
            ]
        });

        let formattedWishlist = wishlist
            .filter(item => item.product)
            .map(item => {
                const prod = item.product.toJSON();
                prod.wishlistId = item.id;
                prod.addedToWishlistAt = item.createdAt;
                return prod;
            });

        // Sorting
        if (sort === 'price-asc') {
            formattedWishlist.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
        } else if (sort === 'price-desc') {
            formattedWishlist.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
        } else if (sort === 'latest') {
            formattedWishlist.sort((a, b) => new Date(b.addedToWishlistAt) - new Date(a.addedToWishlistAt));
        }

        res.status(200).json({
            success: true,
            count: formattedWishlist.length,
            data: formattedWishlist
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching wishlist',
            error: error.message
        });
    }
};

// @desc    Remove Item from Wishlist (by Wishlist ID or Product ID)
// @route   DELETE /api/wishlist/:id
// @access  Protected / Buyer
exports.removeFromWishlist = async (req, res) => {
    try {
        let buyerId = req.user?.id || 1;
        const targetId = req.params.id;

        // Try deleting by Wishlist primary key first, then fallback to Product ID
        let deleted = await Wishlist.destroy({
            where: {
                id: targetId,
                userId: buyerId
            }
        });

        if (deleted === 0) {
            deleted = await Wishlist.destroy({
                where: {
                    productId: targetId,
                    userId: buyerId
                }
            });
        }

        res.status(200).json({
            success: true,
            message: 'Item removed from wishlist successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error removing item from wishlist',
            error: error.message
        });
    }
};

// @desc    Get Recently Viewed Products
// @route   GET /api/recent-products
// @access  Public / Buyer
exports.getRecentProducts = async (req, res) => {
    try {
        const recentProducts = await Product.findAll({
            limit: 6,
            order: [['viewsCount', 'DESC']],
            include: [
                { model: Category, as: 'category' },
                { model: User, as: 'seller', attributes: ['id', 'fullName', 'profilePicture'] }
            ]
        });

        res.status(200).json({
            success: true,
            count: recentProducts.length,
            data: recentProducts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching recent products',
            error: error.message
        });
    }
};

// @desc    Get Buyer Notifications Feed
// @route   GET /api/notifications
// @access  Protected / Buyer
exports.getNotifications = async (req, res) => {
    try {
        let buyerId = req.user?.id;
        if (!buyerId) {
            const buyer = await User.findOne({ where: { role: 'Buyer' } });
            buyerId = buyer ? buyer.id : 1;
        }

        const notifications = await Notification.findAll({
            where: { userId: buyerId },
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json({
            success: true,
            count: notifications.length,
            data: notifications
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching notifications',
            error: error.message
        });
    }
};
