const express = require('express');
const router = express.Router();
const { getProducts, getProductById, createProduct } = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', authorize('AGRI_SHOP', 'ADMIN'), createProduct);

module.exports = router;
