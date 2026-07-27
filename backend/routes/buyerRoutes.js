const express = require('express');
const router = express.Router();
const {
    getBuyerDashboard,
    getBuyerOrders,
    getBuyerOrderById,
    addToWishlist,
    getBuyerWishlist,
    removeFromWishlist,
    getRecentProducts,
    getNotifications
} = require('../controllers/buyerController');

router.get('/buyer/dashboard', getBuyerDashboard);
router.get('/orders', getBuyerOrders);
router.get('/orders/:id', getBuyerOrderById);
router.post('/wishlist', addToWishlist);
router.get('/wishlist', getBuyerWishlist);
router.delete('/wishlist/:id', removeFromWishlist);
router.get('/recent-products', getRecentProducts);
router.get('/notifications', getNotifications);

module.exports = router;
