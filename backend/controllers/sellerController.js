const { Product, Category, User, Order, Offer } = require('../models');
const { Op } = require('sequelize');

// @desc    Get Seller Dashboard Overview & Metrics
// @route   GET /api/seller/dashboard
// @access  Protected / Seller
exports.getDashboardOverview = async (req, res) => {
    try {
        let sellerId = req.user?.id;
        if (!sellerId) {
            const seller = await User.findOne({ where: { role: 'Seller' } });
            sellerId = seller ? seller.id : 1;
        }

        const sellerUser = await User.findByPk(sellerId, {
            attributes: ['id', 'fullName', 'email', 'profilePicture', 'role', 'createdAt']
        });

        // 1. Products Metrics
        const products = await Product.findAll({ where: { sellerId } });
        const totalProducts = products.length;
        const activeProducts = products.filter(p => p.status === 'Published' || p.status === 'Available').length;
        const soldProducts = products.filter(p => p.status === 'Sold').length;
        const draftProducts = products.filter(p => p.status === 'Draft').length;
        const totalViews = products.reduce((acc, p) => acc + (p.viewsCount || 0), 0);

        // 2. Orders Metrics
        const orders = await Order.findAll({ where: { sellerId } });
        const totalOrders = orders.length;
        const totalEarnings = orders
            .filter(o => o.paymentStatus === 'Paid')
            .reduce((acc, o) => acc + parseFloat(o.amount || 0), 0);

        // 3. Offers Metrics
        const offers = await Offer.findAll({ where: { sellerId } });
        const pendingOffers = offers.filter(o => o.status === 'Pending').length;

        res.status(200).json({
            success: true,
            data: {
                seller: sellerUser,
                metrics: {
                    totalProducts,
                    activeProducts,
                    soldProducts,
                    draftProducts,
                    totalEarnings,
                    pendingOffers,
                    totalOrders,
                    totalViews
                }
            }
        });
    } catch (error) {
        console.error('Error fetching seller dashboard:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard metrics',
            error: error.message
        });
    }
};

// @desc    Get Seller Products List with search, status filter, and pagination
// @route   GET /api/seller/products
// @access  Protected / Seller
exports.getSellerProducts = async (req, res) => {
    try {
        let sellerId = req.user?.id;
        if (!sellerId) {
            const seller = await User.findOne({ where: { role: 'Seller' } });
            sellerId = seller ? seller.id : 1;
        }

        const { search, status, sort, page = 1, limit = 20 } = req.query;
        let whereConditions = { sellerId };

        if (search && search.trim() !== '') {
            whereConditions.productName = { [Op.like]: `%${search.trim()}%` };
        }

        if (status && status !== 'all') {
            whereConditions.status = status;
        }

        let orderClause = [['createdAt', 'DESC']];
        if (sort === 'price-asc') orderClause = [['price', 'ASC']];
        if (sort === 'price-desc') orderClause = [['price', 'DESC']];
        if (sort === 'views') orderClause = [['viewsCount', 'DESC']];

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
                    attributes: ['id', 'categoryName']
                }
            ]
        });

        res.status(200).json({
            success: true,
            total: count,
            totalPages: Math.ceil(count / limitNum) || 1,
            currentPage: pageNum,
            data: products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching seller products',
            error: error.message
        });
    }
};

// @desc    Get Seller Orders
// @route   GET /api/seller/orders
// @access  Protected / Seller
exports.getSellerOrders = async (req, res) => {
    try {
        let sellerId = req.user?.id;
        if (!sellerId) {
            const seller = await User.findOne({ where: { role: 'Seller' } });
            sellerId = seller ? seller.id : 1;
        }

        const orders = await Order.findAll({
            where: { sellerId },
            order: [['createdAt', 'DESC']],
            include: [
                {
                    model: Product,
                    as: 'product',
                    attributes: ['id', 'productName', 'price', 'productImages']
                },
                {
                    model: User,
                    as: 'buyer',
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
            message: 'Error fetching seller orders',
            error: error.message
        });
    }
};

// @desc    Get Seller Offers
// @route   GET /api/seller/offers
// @access  Protected / Seller
exports.getSellerOffers = async (req, res) => {
    try {
        let sellerId = req.user?.id;
        if (!sellerId) {
            const seller = await User.findOne({ where: { role: 'Seller' } });
            sellerId = seller ? seller.id : 1;
        }

        const offers = await Offer.findAll({
            where: { sellerId },
            order: [['createdAt', 'DESC']],
            include: [
                {
                    model: Product,
                    as: 'product',
                    attributes: ['id', 'productName', 'price', 'productImages']
                },
                {
                    model: User,
                    as: 'buyer',
                    attributes: ['id', 'fullName', 'email', 'profilePicture']
                }
            ]
        });

        res.status(200).json({
            success: true,
            count: offers.length,
            data: offers
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching seller offers',
            error: error.message
        });
    }
};

// @desc    Update Offer Status (Accept / Reject / Counter)
// @route   PUT /api/seller/offers/:id
// @access  Protected / Seller
exports.updateOfferStatus = async (req, res) => {
    try {
        const offer = await Offer.findByPk(req.params.id);
        if (!offer) {
            return res.status(404).json({
                success: false,
                message: `Offer not found with id ${req.params.id}`
            });
        }

        const { status, counterPrice } = req.body;
        if (status) offer.status = status;
        if (counterPrice !== undefined) offer.counterPrice = parseFloat(counterPrice);

        await offer.save();

        res.status(200).json({
            success: true,
            message: `Offer ${status.toLowerCase()} successfully`,
            data: offer
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating offer status',
            error: error.message
        });
    }
};

// @desc    Get Seller Analytics Breakdown
// @route   GET /api/seller/analytics
// @access  Protected / Seller
exports.getSellerAnalytics = async (req, res) => {
    try {
        let sellerId = req.user?.id;
        if (!sellerId) {
            const seller = await User.findOne({ where: { role: 'Seller' } });
            sellerId = seller ? seller.id : 1;
        }

        const orders = await Order.findAll({ where: { sellerId } });
        const products = await Product.findAll({ where: { sellerId }, include: [{ model: Category, as: 'category' }] });

        // Category breakdown
        const categoryMap = {};
        products.forEach(p => {
            const catName = p.category?.categoryName || 'General';
            categoryMap[catName] = (categoryMap[catName] || 0) + 1;
        });

        const topCategories = Object.keys(categoryMap).map(name => ({
            name,
            count: categoryMap[name],
            percentage: Math.round((categoryMap[name] / (products.length || 1)) * 100)
        }));

        // Monthly Breakdown simulation
        const monthlyAnalytics = [
            { month: 'Jan', sales: 12, earnings: 145000, orders: 12, views: 420 },
            { month: 'Feb', sales: 18, earnings: 210000, orders: 18, views: 680 },
            { month: 'Mar', sales: 25, earnings: 340000, orders: 25, views: 950 },
            { month: 'Apr', sales: 30, earnings: 420000, orders: 30, views: 1200 },
            { month: 'May', sales: 22, earnings: 295000, orders: 22, views: 890 },
            { month: 'Jun', sales: 35, earnings: 480000, orders: 35, views: 1450 }
        ];

        res.status(200).json({
            success: true,
            data: {
                monthlyAnalytics,
                topCategories,
                totalProductViews: products.reduce((acc, p) => acc + (p.viewsCount || 0), 0)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching seller analytics',
            error: error.message
        });
    }
};
