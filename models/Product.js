const mongoose = require('mongoose');

/**
 * Product Schema - Defines the structure for product documents
 */
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a product name'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Please provide a price'],
      min: [0, 'Price cannot be negative'],
    },
    category: {
      type: String,
      required: [true, 'Please provide a category'],
      enum: ['Men', 'Women', 'Kids', 'Accessories', 'All'],
      default: 'All',
    },
    image: {
      type: String,
      default: '',
    },
    stock: {
      type: Number,
      required: [true, 'Please provide stock quantity'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    ratings: {
      average: {
        type: Number,
        min: [0, 'Rating cannot be less than 0'],
        max: [5, 'Rating cannot exceed 5'],
        default: 0,
      },
      count: {
        type: Number,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

/**
 * Index for search optimization
 */
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1, price: 1 });

/**
 * Static method to get products by category
 * @param {string} category - Product category
 * @returns {Promise<Array>} - Array of products
 */
productSchema.statics.findByCategory = async function (category) {
  const query = category === 'All' ? {} : { category };
  return await this.find({ ...query, isActive: true });
};

/**
 * Instance method to check availability
 * @param {number} quantity - Requested quantity
 * @returns {boolean} - True if available
 */
productSchema.methods.isAvailable = function (quantity = 1) {
  return this.stock >= quantity && this.isActive;
};

module.exports = mongoose.model('Product', productSchema);
