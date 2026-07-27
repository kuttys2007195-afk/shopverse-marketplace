const { Review, Product, User, Notification } = require('../models');
const { Op } = require('sequelize');

// @desc    Submit a new product & seller review
// @route   POST /api/reviews
// @access  Protected / Buyer
exports.createReview = async (req, res) => {
    try {
        let userId = req.user?.id;
        if (!userId) {
            const buyer = await User.findOne({ where: { role: 'Buyer' } });
            userId = buyer ? buyer.id : 1;
        }

        const { productId, rating, reviewTitle, reviewDescription, comment, reviewImages } = req.body;

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: 'Product ID is required'
            });
        }

        const parsedRating = parseInt(rating, 10);
        if (isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be an integer between 1 and 5 stars'
            });
        }

        const product = await Product.findByPk(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: `Product with ID ${productId} not found`
            });
        }

        // Prevent duplicate reviews for the same product by the same buyer
        const existingReview = await Review.findOne({
            where: {
                userId,
                productId: parseInt(productId, 10)
            }
        });

        if (existingReview) {
            return res.status(400).json({
                success: false,
                message: 'You have already submitted a review for this product'
            });
        }

        const finalDesc = (reviewDescription || comment || '').trim();
        const imagesStr = Array.isArray(reviewImages) ? JSON.stringify(reviewImages) : (reviewImages || null);

        const review = await Review.create({
            userId: parseInt(userId, 10),
            productId: parseInt(productId, 10),
            sellerId: product.sellerId ? parseInt(product.sellerId, 10) : null,
            rating: parsedRating,
            reviewTitle: reviewTitle ? reviewTitle.trim() : `${parsedRating} Star Review`,
            reviewDescription: finalDesc,
            comment: finalDesc,
            reviewImages: imagesStr,
            isVerifiedPurchase: true
        });

        // Trigger Notifications
        if (product.sellerId) {
            await Notification.create({
                userId: product.sellerId,
                title: 'New Customer Review Received ⭐',
                message: `A customer left a ${parsedRating}-star review for your product "${product.productName}".`,
                type: 'ReviewReceived',
                productId: product.id,
                isRead: false
            });
        }

        await Notification.create({
            userId,
            title: 'Review Published Successfully',
            message: `Thank you! Your ${parsedRating}-star review for "${product.productName}" has been published.`,
            type: 'ReviewReceived',
            productId: product.id,
            isRead: false
        });

        // Socket.io Emit
        const io = req.app.get('socketio');
        if (io) {
            io.emit('new_notification', {
                userId: product.sellerId,
                title: 'New Review Received'
            });
        }

        const createdReview = await Review.findByPk(review.id, {
            include: [
                { model: User, as: 'user', attributes: ['id', 'fullName', 'profilePicture'] },
                { model: Product, as: 'product' }
            ]
        });

        res.status(201).json({
            success: true,
            message: 'Thank you! Your review has been published successfully.',
            data: createdReview
        });
    } catch (error) {
        console.error('Error submitting review:', error);
        res.status(500).json({
            success: false,
            message: 'Server error submitting review',
            error: error.message
        });
    }
};

// @desc    Get All Reviews (Filterable by productId, sellerId, userId)
// @route   GET /api/reviews
// @access  Public / Protected
exports.getReviews = async (req, res) => {
    try {
        const { productId, sellerId, userId } = req.query;
        let whereConditions = {};

        if (productId) whereConditions.productId = productId;
        if (sellerId) whereConditions.sellerId = sellerId;
        if (userId) whereConditions.userId = userId;

        const reviews = await Review.findAll({
            where: whereConditions,
            order: [['createdAt', 'DESC']],
            include: [
                { model: User, as: 'user', attributes: ['id', 'fullName', 'profilePicture'] },
                { model: Product, as: 'product' }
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
            message: 'Error fetching reviews',
            error: error.message
        });
    }
};

// @desc    Get Product Reviews & Rating Distribution Analytics (5★-1★)
// @route   GET /api/reviews/product/:productId
// @access  Public
exports.getProductReviews = async (req, res) => {
    try {
        const { productId } = req.params;

        const reviews = await Review.findAll({
            where: { productId },
            order: [['createdAt', 'DESC']],
            include: [
                { model: User, as: 'user', attributes: ['id', 'fullName', 'profilePicture'] }
            ]
        });

        const totalReviews = reviews.length;
        let sumRating = 0;
        let breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

        reviews.forEach((r) => {
            sumRating += r.rating;
            if (breakdown[r.rating] !== undefined) {
                breakdown[r.rating] += 1;
            }
        });

        const averageRating = totalReviews > 0 ? parseFloat((sumRating / totalReviews).toFixed(1)) : 0;

        res.status(200).json({
            success: true,
            count: totalReviews,
            averageRating,
            breakdown,
            data: reviews
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching product reviews',
            error: error.message
        });
    }
};

// @desc    Get Seller Reviews & Positive Feedback Percentage Analytics
// @route   GET /api/reviews/seller/:sellerId
// @access  Public
exports.getSellerReviews = async (req, res) => {
    try {
        const { sellerId } = req.params;

        const reviews = await Review.findAll({
            where: { sellerId },
            order: [['createdAt', 'DESC']],
            include: [
                { model: User, as: 'user', attributes: ['id', 'fullName', 'profilePicture'] },
                { model: Product, as: 'product' }
            ]
        });

        const totalReviews = reviews.length;
        let sumRating = 0;
        let positiveCount = 0; // Ratings >= 4 stars

        reviews.forEach((r) => {
            sumRating += r.rating;
            if (r.rating >= 4) positiveCount += 1;
        });

        const averageRating = totalReviews > 0 ? parseFloat((sumRating / totalReviews).toFixed(1)) : 0;
        const positivePercentage = totalReviews > 0 ? Math.round((positiveCount / totalReviews) * 100) : 100;

        res.status(200).json({
            success: true,
            count: totalReviews,
            averageRating,
            positivePercentage,
            data: reviews
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching seller reviews',
            error: error.message
        });
    }
};

// @desc    Edit Review
// @route   PUT /api/reviews/:id
// @access  Protected / Buyer
exports.updateReview = async (req, res) => {
    try {
        const review = await Review.findByPk(req.params.id);
        if (!review) {
            return res.status(404).json({
                success: false,
                message: `Review not found with id ${req.params.id}`
            });
        }

        const { rating, reviewTitle, reviewDescription, comment, reviewImages } = req.body;

        if (rating !== undefined) {
            const parsed = parseInt(rating, 10);
            if (!isNaN(parsed) && parsed >= 1 && parsed <= 5) {
                review.rating = parsed;
            }
        }

        if (reviewTitle !== undefined) review.reviewTitle = reviewTitle.trim();
        const finalDesc = reviewDescription || comment;
        if (finalDesc !== undefined) {
            review.reviewDescription = finalDesc.trim();
            review.comment = finalDesc.trim();
        }
        if (reviewImages !== undefined) {
            review.reviewImages = Array.isArray(reviewImages) ? JSON.stringify(reviewImages) : reviewImages;
        }

        await review.save();

        res.status(200).json({
            success: true,
            message: 'Review updated successfully',
            data: review
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating review',
            error: error.message
        });
    }
};

// @desc    Delete Review
// @route   DELETE /api/reviews/:id
// @access  Protected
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
