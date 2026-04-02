const express = require('express');
const router = express.Router();

// Import controllers
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsByCategory,
  getCategories,
} = require('../controllers/productController');

// Import middleware
const { protect, authorize } = require('../middleware/auth');
const { productValidation } = require('../middleware/validator');

/**
 * @route   GET /api/products
 * @desc    Get all products
 * @access  Public
 */
router.get('/', getProducts);

/**
 * @route   GET /api/products/categories/all
 * @desc    Get all categories
 * @access  Public
 */
router.get('/categories/all', getCategories);

/**
 * @route   GET /api/products/category/:category
 * @desc    Get products by category
 * @access  Public
 */
router.get('/category/:category', getProductsByCategory);

/**
 * @route   GET /api/products/:id
 * @desc    Get single product
 * @access  Public
 */
router.get('/:id', getProduct);

/**
 * @route   POST /api/products
 * @desc    Create new product
 * @access  Private/Admin
 */
router.post('/', protect, authorize('admin'), productValidation, createProduct);

/**
 * @route   PUT /api/products/:id
 * @desc    Update product
 * @access  Private/Admin
 */
router.put('/:id', protect, authorize('admin'), productValidation, updateProduct);

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete product
 * @access  Private/Admin
 */
router.delete('/:id', protect, authorize('admin'), deleteProduct);

module.exports = router;
