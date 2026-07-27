const { Report, Product, User, Notification } = require('../models');
const { Op } = require('sequelize');

// @desc    Submit a new product report
// @route   POST /api/reports
// @access  Protected / User
exports.createReport = async (req, res) => {
    try {
        let reportedBy = req.user?.id;
        if (!reportedBy) {
            const buyer = await User.findOne({ where: { role: 'Buyer' } });
            reportedBy = buyer ? buyer.id : 1;
        }

        const { productId, reason, description } = req.body;

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: 'Product ID is required'
            });
        }

        if (!reason) {
            return res.status(400).json({
                success: false,
                message: 'Please select a reason for reporting this product'
            });
        }

        const product = await Product.findByPk(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: `Product with ID ${productId} not found`
            });
        }

        // Prevent duplicate reports for the same product by the same user
        const existingReport = await Report.findOne({
            where: {
                reportedBy: parseInt(reportedBy, 10),
                productId: parseInt(productId, 10)
            }
        });

        if (existingReport) {
            return res.status(400).json({
                success: false,
                message: 'You have already reported this product listing. Our team is inspecting it.'
            });
        }

        const report = await Report.create({
            productId: parseInt(productId, 10),
            reportedBy: parseInt(reportedBy, 10),
            reason,
            description: description ? description.trim() : '',
            status: 'Pending'
        });

        // Trigger Notification to Admin
        const adminUser = await User.findOne({ where: { role: 'Admin' } });
        const adminId = adminUser ? adminUser.id : 1;

        await Notification.create({
            userId: adminId,
            title: 'New Product Listing Reported 🚨',
            message: `Product "${product.productName}" was reported for "${reason}". Please inspect the listing.`,
            type: 'AdminAnnouncement',
            productId: product.id,
            isRead: false
        });

        // Socket.io Emit
        const io = req.app.get('socketio');
        if (io) {
            io.emit('new_notification', {
                userId: adminId,
                title: 'New Product Report'
            });
        }

        const createdReport = await Report.findByPk(report.id, {
            include: [
                { model: Product, as: 'product', include: [{ model: User, as: 'seller' }] },
                { model: User, as: 'reporter', attributes: ['id', 'fullName', 'email'] }
            ]
        });

        res.status(201).json({
            success: true,
            message: 'Thank you. Your report has been submitted successfully and will be reviewed by our moderation team.',
            data: createdReport
        });
    } catch (error) {
        console.error('Error creating report:', error);
        res.status(500).json({
            success: false,
            message: 'Server error submitting product report',
            error: error.message
        });
    }
};

// @desc    Get all reported products for Admin
// @route   GET /api/reports
// @access  Protected Admin
exports.getReports = async (req, res) => {
    try {
        const { search, status } = req.query;
        let whereConditions = {};

        if (status && status !== 'all') {
            whereConditions.status = status;
        }

        const reports = await Report.findAll({
            where: whereConditions,
            order: [['createdAt', 'DESC']],
            include: [
                {
                    model: Product,
                    as: 'product',
                    include: [{ model: User, as: 'seller', attributes: ['id', 'fullName', 'email', 'profilePicture'] }]
                },
                {
                    model: User,
                    as: 'reporter',
                    attributes: ['id', 'fullName', 'email', 'profilePicture']
                }
            ]
        });

        // Filter search locally if product or seller name query provided
        let filtered = reports;
        if (search) {
            const query = search.toLowerCase();
            filtered = reports.filter((r) => {
                const prodName = r.product?.productName?.toLowerCase() || '';
                const sellerName = r.product?.seller?.fullName?.toLowerCase() || '';
                const reporterName = r.reporter?.fullName?.toLowerCase() || '';
                const reasonStr = r.reason?.toLowerCase() || '';
                return prodName.includes(query) || sellerName.includes(query) || reporterName.includes(query) || reasonStr.includes(query);
            });
        }

        res.status(200).json({
            success: true,
            count: filtered.length,
            data: filtered
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching reported products',
            error: error.message
        });
    }
};

// @desc    Get report by ID
// @route   GET /api/reports/:id
// @access  Protected Admin
exports.getReportById = async (req, res) => {
    try {
        const report = await Report.findByPk(req.params.id, {
            include: [
                { model: Product, as: 'product', include: [{ model: User, as: 'seller' }] },
                { model: User, as: 'reporter' }
            ]
        });

        if (!report) {
            return res.status(404).json({
                success: false,
                message: `Report not found with id ${req.params.id}`
            });
        }

        res.status(200).json({
            success: true,
            data: report
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching report',
            error: error.message
        });
    }
};

// @desc    Update report status (Pending, Reviewed, Resolved, Ignored)
// @route   PUT /api/reports/:id
// @access  Protected Admin
exports.updateReport = async (req, res) => {
    try {
        const report = await Report.findByPk(req.params.id);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: `Report not found with id ${req.params.id}`
            });
        }

        const { status } = req.body;
        if (status) report.status = status;
        await report.save();

        res.status(200).json({
            success: true,
            message: `Report status updated to ${report.status}`,
            data: report
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating report status',
            error: error.message
        });
    }
};

// @desc    Delete report record
// @route   DELETE /api/reports/:id
// @access  Protected Admin
exports.deleteReport = async (req, res) => {
    try {
        const report = await Report.findByPk(req.params.id);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: `Report not found with id ${req.params.id}`
            });
        }

        await report.destroy();

        res.status(200).json({
            success: true,
            message: 'Report record deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting report record',
            error: error.message
        });
    }
};
