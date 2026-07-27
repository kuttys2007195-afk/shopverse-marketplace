const express = require('express');
const router = express.Router();
const {
    getProducts,
    searchProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    addReview
} = require('../controllers/productController');

router.get('/search', searchProducts);

router.route('/')
    .get(getProducts)
    .post(createProduct);

router.route('/:id')
    .get(getProductById)
    .put(updateProduct)
    .delete(deleteProduct);

router.route('/:id/reviews')
    .post(addReview);

module.exports = router;
