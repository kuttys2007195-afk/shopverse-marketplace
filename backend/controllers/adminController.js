const { User, Product, Category, Report, Review, Order, Notification, Verification } = require('../models');
const { Op } = require('sequelize');

// @desc    Get Admin Dashboard Overview Metrics & Charts
// @route   GET /api/admin/dashboard
// @access  Protected / Admin
exports.getDashboardOverview = async (req, res) => {
    try {
        const totalUsers = await User.count();
        const totalSellers = await User.count({ where: { role: 'Seller' } });
        const totalBuyers = await User.count({ where: { role: 'Buyer' } });

        const totalProducts = await Product.count();
        const activeProducts = await Product.count({ where: { status: 'Available' } });
        const soldProducts = await Product.count({ where: { status: 'Sold' } });

        const pendingReports = await Report.count({ where: { status: 'Pending' } });
        const totalCategories = await Category.count();

        // Products by Category Distribution
        const categories = await Category.findAll({
            include: [{ model: Product, as: 'products', attributes: ['id'] }]
        });

        const categoryDistribution = categories.map((c) => ({
            name: c.categoryName,
            count: c.products ? c.products.length : 0
        }));

        // Recent Notifications for Admin
        const recentNotifications = await Notification.findAll({
            limit: 5,
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json({
            success: true,
            metrics: {
                totalUsers,
                totalSellers,
                totalBuyers,
                totalProducts,
                activeProducts,
                soldProducts,
                pendingReports,
                totalCategories
            },
            categoryDistribution,
            recentNotifications
        });
    } catch (error) {
        console.error('Admin dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching admin dashboard overview',
            error: error.message
        });
    }
};

// @desc    Get All Users for Admin
// @route   GET /api/admin/users
// @access  Protected / Admin
exports.getUsers = async (req, res) => {
    try {
        const { role, search } = req.query;
        let whereClause = {};

        if (role && role !== 'all') {
            whereClause.role = role;
        }

        const users = await User.findAll({
            where: whereClause,
            order: [['createdAt', 'DESC']],
            attributes: { exclude: ['password'] }
        });

        let filtered = users;
        if (search) {
            const query = search.toLowerCase();
            filtered = users.filter(u =>
                u.fullName?.toLowerCase().includes(query) ||
                u.email?.toLowerCase().includes(query)
            );
        }

        res.status(200).json({
            success: true,
            count: filtered.length,
            data: filtered
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching users list',
            error: error.message
        });
    }
};

// @desc    Get All Products for Admin Moderation
// @route   GET /api/admin/products
// @access  Protected / Admin
exports.getProducts = async (req, res) => {
    try {
        const products = await Product.findAll({
            order: [['createdAt', 'DESC']],
            include: [
                { model: Category, as: 'category', attributes: ['id', 'categoryName'] },
                { model: User, as: 'seller', attributes: ['id', 'fullName', 'email'] }
            ]
        });

        res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching products list',
            error: error.message
        });
    }
};

// @desc    Get All Categories with Product Count
// @route   GET /api/admin/categories
// @access  Protected / Admin
exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.findAll({
            order: [['categoryName', 'ASC']],
            include: [{ model: Product, as: 'products', attributes: ['id'] }]
        });

        const data = categories.map((c) => ({
            id: c.id,
            categoryName: c.categoryName,
            slug: c.slug,
            description: c.description,
            categoryIcon: c.categoryIcon,
            productCount: c.products ? c.products.length : 0
        }));

        res.status(200).json({
            success: true,
            count: data.length,
            data
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching categories list',
            error: error.message
        });
    }
};

// @desc    Get All Reviews for Admin
// @route   GET /api/admin/reviews
// @access  Protected / Admin
exports.getReviews = async (req, res) => {
    try {
        const reviews = await Review.findAll({
            order: [['createdAt', 'DESC']],
            include: [
                { model: User, as: 'user', attributes: ['id', 'fullName', 'email'] },
                { model: Product, as: 'product', attributes: ['id', 'productName', 'price'] }
            ]
        });

        res.status(200).json({
            success: true,
            count: reviews.length,
            data: reviews
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching reviews list',
            error: error.message
        });
    }
};

// @desc    Update User (Role, Verification, Account Status)
// @route   PUT /api/admin/users/:id
// @access  Protected / Admin
exports.updateUser = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: `User not found with id ${req.params.id}`
            });
        }

        const { role, isVerified, accountStatus } = req.body;
        if (role) user.role = role;
        if (isVerified !== undefined) user.isVerified = Boolean(isVerified);
        if (accountStatus) user.accountStatus = accountStatus;

        await user.save();

        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating user',
            error: error.message
        });
    }
};

// @desc    Update Product (Status, Featured)
// @route   PUT /api/admin/products/:id
// @access  Protected / Admin
exports.updateProduct = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: `Product not found with id ${req.params.id}`
            });
        }

        const { status, isFeatured } = req.body;
        if (status) product.status = status;
        if (isFeatured !== undefined) product.isFeatured = Boolean(isFeatured);

        await product.save();

        res.status(200).json({
            success: true,
            message: 'Product updated successfully',
            data: product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating product',
            error: error.message
        });
    }
};

// @desc    Delete User
// @route   DELETE /api/admin/users/:id
// @access  Protected / Admin
exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: `User not found with id ${req.params.id}`
            });
        }

        await user.destroy();

        res.status(200).json({
            success: true,
            message: 'User account deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting user',
            error: error.message
        });
    }
};

// @desc    Delete Product Listing
// @route   DELETE /api/admin/products/:id
// @access  Protected / Admin
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: `Product not found with id ${req.params.id}`
            });
        }

        await product.destroy();

        res.status(200).json({
            success: true,
            message: 'Product listing deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting product listing',
            error: error.message
        });
    }
};

// @desc    Delete Review
// @route   DELETE /api/admin/reviews/:id
// @access  Protected / Admin
exports.deleteReview = async (req, res) => {
    try {
        const review = await Review.findByPk(req.params.id);
        if (!review) {
            return res.status(404).json({
                success: false,
                message: `Review not found with id ${req.params.id}`
            });
        }

        await review.destroy();

        res.status(200).json({
            success: true,
            message: 'Review deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting review',
            error: error.message
        });
    }
};
