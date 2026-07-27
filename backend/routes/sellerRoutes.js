const express = require('express');
const router = express.Router();
const {
    getDashboardOverview,
    getSellerProducts,
    getSellerOrders,
    getSellerOffers,
    updateOfferStatus,
    getSellerAnalytics
} = require('../controllers/sellerController');

router.get('/dashboard', getDashboardOverview);
router.get('/products', getSellerProducts);
router.get('/orders', getSellerOrders);
router.get('/offers', getSellerOffers);
router.put('/offers/:id', updateOfferStatus);
router.get('/analytics', getSellerAnalytics);

module.exports = router;
