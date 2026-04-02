const express = require('express');
const router = express.Router();

// Import controllers
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  syncCart,
} = require('../controllers/cartController');

// Import middleware
const { protect } = require('../middleware/auth');
const { cartItemValidation, cartQuantityValidation } = require('../middleware/validator');

/**
 * @route   GET /api/cart
 * @desc    Get user's cart
 * @access  Private
 */
router.get('/', protect, getCart);

/**
 * @route   POST /api/cart/items
 * @desc    Add item to cart
 * @access  Private
 */
router.post('/items', protect, cartItemValidation, addToCart);

/**
 * @route   PUT /api/cart/items/:productId
 * @desc    Update cart item quantity
 * @access  Private
 */
router.put('/items/:productId', protect, cartQuantityValidation, updateCartItem);

/**
 * @route   DELETE /api/cart/items/:productId
 * @desc    Remove item from cart
 * @access  Private
 */
router.delete('/items/:productId', protect, removeFromCart);

/**
 * @route   DELETE /api/cart
 * @desc    Clear cart
 * @access  Private
 */
router.delete('/', protect, clearCart);

/**
 * @route   POST /api/cart/sync
 * @desc    Sync cart with frontend state
 * @access  Private
 */
router.post('/sync', protect, syncCart);

module.exports = router;
