const mongoose = require('mongoose');

/**
 * Cart Item Schema - Embedded document for cart items
 */
const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1'],
    default: 1,
  },
  price: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative'],
  },
  addedAt: {
    type: Date,
    default: Date.now,
  },
});

/**
 * Cart Schema - Defines the structure for cart documents
 */
const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // One cart per user
    },
    items: [cartItemSchema],
    totalAmount: {
      type: Number,
      default: 0,
      min: [0, 'Total amount cannot be negative'],
    },
    totalItems: {
      type: Number,
      default: 0,
      min: [0, 'Total items cannot be negative'],
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Pre-save middleware to calculate totals
 */
cartSchema.pre('save', function (next) {
  this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.totalAmount = this.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  next();
});

/**
 * Instance method to add item to cart
 * @param {string} productId - Product ID
 * @param {number} quantity - Quantity to add
 * @param {number} price - Product price
 * @returns {Promise<void>}
 */
cartSchema.methods.addItem = async function (productId, quantity, price) {
  const existingItem = this.items.find(
    (item) => item.product.toString() === productId
  );

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    this.items.push({
      product: productId,
      quantity,
      price,
    });
  }

  await this.save();
};

/**
 * Instance method to remove item from cart
 * @param {string} productId - Product ID
 * @returns {Promise<void>}
 */
cartSchema.methods.removeItem = async function (productId) {
  this.items = this.items.filter(
    (item) => item.product.toString() !== productId
  );
  await this.save();
};

/**
 * Instance method to update item quantity
 * @param {string} productId - Product ID
 * @param {number} quantity - New quantity
 * @returns {Promise<void>}
 */
cartSchema.methods.updateQuantity = async function (productId, quantity) {
  const item = this.items.find(
    (item) => item.product.toString() === productId
  );

  if (item) {
    if (quantity <= 0) {
      await this.removeItem(productId);
    } else {
      item.quantity = quantity;
      await this.save();
    }
  }
};

/**
 * Instance method to clear cart
 * @returns {Promise<void>}
 */
cartSchema.methods.clearCart = async function () {
  this.items = [];
  this.totalAmount = 0;
  this.totalItems = 0;
  await this.save();
};

module.exports = mongoose.model('Cart', cartSchema);
