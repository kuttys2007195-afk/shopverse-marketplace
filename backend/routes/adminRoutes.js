const express = require('express');
const router = express.Router();
const {
    getDashboardOverview,
    getUsers,
    getProducts,
    getCategories,
    getReviews,
    updateUser,
    updateProduct,
    deleteUser,
    deleteProduct,
    deleteReview
} = require('../controllers/adminController');

router.get('/dashboard', getDashboardOverview);
router.get('/users', getUsers);
router.get('/products', getProducts);
router.get('/categories', getCategories);
router.get('/reviews', getReviews);

router.put('/users/:id', updateUser);
router.put('/products/:id', updateProduct);

router.delete('/users/:id', deleteUser);
router.delete('/products/:id', deleteProduct);
router.delete('/reviews/:id', deleteReview);

module.exports = router;
