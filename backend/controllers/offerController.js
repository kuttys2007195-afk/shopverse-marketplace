const { Offer, Product, Category, User } = require('../models');
const { Op } = require('sequelize');

// @desc    Create / Submit a new price offer
// @route   POST /api/offers
// @access  Protected / Buyer
exports.createOffer = async (req, res) => {
    try {
        let buyerId = req.user?.id;
        if (!buyerId) {
            const buyer = await User.findOne({ where: { role: 'Buyer' } });
            buyerId = buyer ? buyer.id : 1;
        }

        const { productId, offerPrice, message } = req.body;

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: 'Product ID is required'
            });
        }

        const parsedOfferPrice = parseFloat(offerPrice);
        if (isNaN(parsedOfferPrice) || parsedOfferPrice <= 1) {
            return res.status(400).json({
                success: false,
                message: 'Offer price must be greater than ₹1'
            });
        }

        // Fetch Product Details
        const product = await Product.findByPk(productId, {
            include: [{ model: User, as: 'seller' }]
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: `Product with ID ${productId} not found`
            });
        }

        const originalPrice = parseFloat(product.price);
        if (parsedOfferPrice > originalPrice) {
            return res.status(400).json({
                success: false,
                message: `Offer price (₹${parsedOfferPrice}) cannot exceed the original product price (₹${originalPrice})`
            });
        }

        // Prevent duplicate pending offers from the same buyer
        const existingPendingOffer = await Offer.findOne({
            where: {
                buyerId: buyerId,
                productId: parseInt(productId, 10),
                status: 'Pending'
            }
        });

        if (existingPendingOffer) {
            return res.status(400).json({
                success: false,
                message: 'You already have an active pending offer for this product'
            });
        }

        const offer = await Offer.create({
            buyerId: parseInt(buyerId, 10),
            sellerId: parseInt(product.sellerId, 10),
            productId: parseInt(productId, 10),
            originalPrice,
            offerPrice: parsedOfferPrice,
            offeredPrice: parsedOfferPrice,
            message: message ? message.trim() : '',
            status: 'Pending'
        });

        // Socket.io Real-Time Emit
        const io = req.app.get('socketio');
        if (io) {
            io.emit('new_offer', {
                message: `New offer of ₹${parsedOfferPrice} received for ${product.productName}!`,
                offerId: offer.id,
                sellerId: product.sellerId
            });
        }

        const createdOffer = await Offer.findByPk(offer.id, {
            include: [
                { model: Product, as: 'product' },
                { model: User, as: 'seller', attributes: ['id', 'fullName', 'email'] },
                { model: User, as: 'buyer', attributes: ['id', 'fullName', 'email'] }
            ]
        });

        res.status(201).json({
            success: true,
            message: 'Offer submitted successfully!',
            data: createdOffer
        });
    } catch (error) {
        console.error('Error submitting offer:', error);
        res.status(500).json({
            success: false,
            message: 'Server error submitting offer',
            error: error.message
        });
    }
};

// @desc    Get user's offers (Buyer sent or Seller received)
// @route   GET /api/offers
// @access  Protected
exports.getOffers = async (req, res) => {
    try {
        let userId = req.user?.id;
        if (!userId) {
            const buyer = await User.findOne({ where: { role: 'Buyer' } });
            userId = buyer ? buyer.id : 1;
        }

        const { status, role } = req.query;
        let whereConditions = {};

        if (role === 'seller') {
            whereConditions.sellerId = userId;
        } else {
            whereConditions[Op.or] = [{ buyerId: userId }, { sellerId: userId }];
        }

        if (status && status !== 'all') {
            whereConditions.status = status;
        }

        const offers = await Offer.findAll({
            where: whereConditions,
            order: [['createdAt', 'DESC']],
            include: [
                {
                    model: Product,
                    as: 'product',
                    include: [{ model: Category, as: 'category' }]
                },
                {
                    model: User,
                    as: 'buyer',
                    attributes: ['id', 'fullName', 'email', 'profilePicture']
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
            count: offers.length,
            data: offers
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching offers',
            error: error.message
        });
    }
};

// @desc    Get offer by ID
// @route   GET /api/offers/:id
// @access  Protected
exports.getOfferById = async (req, res) => {
    try {
        const offer = await Offer.findByPk(req.params.id, {
            include: [
                { model: Product, as: 'product' },
                { model: User, as: 'buyer', attributes: ['id', 'fullName', 'email'] },
                { model: User, as: 'seller', attributes: ['id', 'fullName', 'email'] }
            ]
        });

        if (!offer) {
            return res.status(404).json({
                success: false,
                message: `Offer not found with id ${req.params.id}`
            });
        }

        res.status(200).json({
            success: true,
            data: offer
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching offer',
            error: error.message
        });
    }
};

// @desc    Accept Offer / Counter Offer -> Automatically sets Product status to "Reserved"
// @route   PUT /api/offers/:id/accept
// @access  Protected
exports.acceptOffer = async (req, res) => {
    try {
        const offer = await Offer.findByPk(req.params.id, {
            include: [{ model: Product, as: 'product' }]
        });

        if (!offer) {
            return res.status(404).json({
                success: false,
                message: `Offer not found with id ${req.params.id}`
            });
        }

        offer.status = 'Accepted';
        await offer.save();

        // Automatically change Product status to "Reserved"
        if (offer.product) {
            offer.product.status = 'Reserved';
            await offer.product.save();
        }

        // Socket.io Emit
        const io = req.app.get('socketio');
        if (io) {
            io.emit('offer_accepted', {
                message: `Offer for ${offer.product?.productName} accepted! Item is now Reserved.`,
                offerId: offer.id,
                productId: offer.productId
            });
            io.emit('product_reserved', {
                message: `Product ${offer.product?.productName} has been Reserved!`,
                productId: offer.productId
            });
        }

        res.status(200).json({
            success: true,
            message: 'Offer accepted! Product has been marked as Reserved.',
            data: offer
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error accepting offer',
            error: error.message
        });
    }
};

// @desc    Reject Offer
// @route   PUT /api/offers/:id/reject
// @access  Protected
exports.rejectOffer = async (req, res) => {
    try {
        const offer = await Offer.findByPk(req.params.id, {
            include: [{ model: Product, as: 'product' }]
        });

        if (!offer) {
            return res.status(404).json({
                success: false,
                message: `Offer not found with id ${req.params.id}`
            });
        }

        offer.status = 'Rejected';
        await offer.save();

        // Socket.io Emit
        const io = req.app.get('socketio');
        if (io) {
            io.emit('offer_rejected', {
                message: `Offer for ${offer.product?.productName} was rejected.`,
                offerId: offer.id
            });
        }

        res.status(200).json({
            success: true,
            message: 'Offer rejected successfully',
            data: offer
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error rejecting offer',
            error: error.message
        });
    }
};

// @desc    Send Counter Offer
// @route   PUT /api/offers/:id/counter
// @access  Protected / Seller
exports.counterOffer = async (req, res) => {
    try {
        const offer = await Offer.findByPk(req.params.id, {
            include: [{ model: Product, as: 'product' }]
        });

        if (!offer) {
            return res.status(404).json({
                success: false,
                message: `Offer not found with id ${req.params.id}`
            });
        }

        const { counterOffer, counterPrice, message } = req.body;
        const finalCounterPrice = parseFloat(counterOffer || counterPrice);

        if (isNaN(finalCounterPrice) || finalCounterPrice <= 1) {
            return res.status(400).json({
                success: false,
                message: 'Counter offer price must be greater than ₹1'
            });
        }

        offer.counterOffer = finalCounterPrice;
        offer.counterPrice = finalCounterPrice;
        offer.status = 'Countered';
        if (message) offer.message = message.trim();
        await offer.save();

        // Socket.io Emit
        const io = req.app.get('socketio');
        if (io) {
            io.emit('counter_offer', {
                message: `Counter offer of ₹${finalCounterPrice} received for ${offer.product?.productName}!`,
                offerId: offer.id,
                buyerId: offer.buyerId
            });
        }

        res.status(200).json({
            success: true,
            message: 'Counter offer sent successfully',
            data: offer
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error sending counter offer',
            error: error.message
        });
    }
};

// @desc    Cancel Offer
// @route   PUT /api/offers/:id/cancel
// @access  Protected / Buyer
exports.cancelOffer = async (req, res) => {
    try {
        const offer = await Offer.findByPk(req.params.id);

        if (!offer) {
            return res.status(404).json({
                success: false,
                message: `Offer not found with id ${req.params.id}`
            });
        }

        offer.status = 'Cancelled';
        await offer.save();

        res.status(200).json({
            success: true,
            message: 'Offer cancelled successfully',
            data: offer
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error cancelling offer',
            error: error.message
        });
    }
};
