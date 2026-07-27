const express = require('express');
const router = express.Router();
const {
    createReview,
    getReviews,
    getProductReviews,
    getSellerReviews,
    updateReview,
    deleteReview
} = require('../controllers/reviewController');

router.post('/', createReview);
router.get('/', getReviews);
router.get('/product/:productId', getProductReviews);
router.get('/seller/:sellerId', getSellerReviews);
router.put('/:id', updateReview);
router.delete('/:id', deleteReview);

module.exports = router;
