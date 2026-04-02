const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * @desc    Get user's cart
 * @route   GET /api/cart
 * @access  Private
 */
const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id }).populate(
    'items.product',
    'name price image category isActive'
  );

  if (!cart) {
    return res.status(200).json({
      success: true,
      data: {
        items: [],
        totalAmount: 0,
        totalItems: 0,
      },
    });
  }

  // Filter out inactive products
  const activeItems = cart.items.filter((item) => item.product && item.product.isActive);

  res.status(200).json({
    success: true,
    data: {
      items: activeItems,
      totalAmount: cart.totalAmount,
      totalItems: cart.totalItems,
    },
  });
});

/**
 * @desc    Add item to cart
 * @route   POST /api/cart/items
 * @access  Private
 */
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  // Check if product exists and is active
  const product = await Product.findById(productId);

  if (!product || !product.isActive) {
    return res.status(404).json({
      success: false,
      message: 'Product not found',
    });
  }

  // Check stock availability
  if (!product.isAvailable(quantity)) {
    return res.status(400).json({
      success: false,
      message: 'Insufficient stock',
    });
  }

  // Find or create cart
  let cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    cart = await Cart.create({
      user: req.user.id,
      items: [],
    });
  }

  // Add item to cart
  await cart.addItem(productId, quantity, product.price);

  // Populate and return updated cart
  const updatedCart = await Cart.findById(cart._id).populate(
    'items.product',
    'name price image category'
  );

  res.status(200).json({
    success: true,
    message: 'Item added to cart',
    data: updatedCart,
  });
});

/**
 * @desc    Update cart item quantity
 * @route   PUT /api/cart/items/:productId
 * @access  Private
 */
const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;

  // Check if product exists
  const product = await Product.findById(productId);

  if (!product || !product.isActive) {
    return res.status(404).json({
      success: false,
      message: 'Product not found',
    });
  }

  // Check stock availability
  if (quantity > 0 && !product.isAvailable(quantity)) {
    return res.status(400).json({
      success: false,
      message: 'Insufficient stock',
    });
  }

  const cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    return res.status(404).json({
      success: false,
      message: 'Cart not found',
    });
  }

  await cart.updateQuantity(productId, quantity);

  const updatedCart = await Cart.findById(cart._id).populate(
    'items.product',
    'name price image category'
  );

  res.status(200).json({
    success: true,
    message: quantity === 0 ? 'Item removed from cart' : 'Cart updated',
    data: updatedCart,
  });
});

/**
 * @desc    Remove item from cart
 * @route   DELETE /api/cart/items/:productId
 * @access  Private
 */
const removeFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    return res.status(404).json({
      success: false,
      message: 'Cart not found',
    });
  }

  await cart.removeItem(productId);

  const updatedCart = await Cart.findById(cart._id).populate(
    'items.product',
    'name price image category'
  );

  res.status(200).json({
    success: true,
    message: 'Item removed from cart',
    data: updatedCart,
  });
});

/**
 * @desc    Clear cart
 * @route   DELETE /api/cart
 * @access  Private
 */
const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    return res.status(404).json({
      success: false,
      message: 'Cart not found',
    });
  }

  await cart.clearCart();

  res.status(200).json({
    success: true,
    message: 'Cart cleared successfully',
    data: {
      items: [],
      totalAmount: 0,
      totalItems: 0,
    },
  });
});

/**
 * @desc    Sync cart (for frontend state synchronization)
 * @route   POST /api/cart/sync
 * @access  Private
 */
const syncCart = asyncHandler(async (req, res) => {
  const { items } = req.body; // Array of { productId, quantity }

  let cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    cart = new Cart({
      user: req.user.id,
      items: [],
    });
  }

  // Validate and sync items
  const validItems = [];

  for (const item of items) {
    const product = await Product.findById(item.productId);

    if (product && product.isActive && product.isAvailable(item.quantity)) {
      validItems.push({
        product: item.productId,
        quantity: item.quantity,
        price: product.price,
      });
    }
  }

  cart.items = validItems;
  await cart.save();

  const updatedCart = await Cart.findById(cart._id).populate(
    'items.product',
    'name price image category'
  );

  res.status(200).json({
    success: true,
    data: updatedCart,
  });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  syncCart,
};
