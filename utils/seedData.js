const User = require('../models/User');
const Product = require('../models/Product');

/**
 * Seed initial products data
 * Matches the frontend data structure
 */
const seedProducts = async () => {
  const products = [
    {
      name: 'Casual T-Shirt',
      category: 'Men',
      price: 999,
      description: 'Comfortable casual t-shirt for everyday wear',
      stock: 50,
      isActive: true,
    },
    {
      name: 'Denim Jacket',
      category: 'Men',
      price: 2499,
      description: 'Stylish denim jacket for a trendy look',
      stock: 30,
      isActive: true,
    },
    {
      name: 'Summer Dress',
      category: 'Women',
      price: 1499,
      description: 'Light and breezy summer dress',
      stock: 40,
      isActive: true,
    },
    {
      name: 'Skirt',
      category: 'Women',
      price: 1299,
      description: 'Elegant skirt for any occasion',
      stock: 35,
      isActive: true,
    },
    {
      name: 'Hoodie',
      category: 'Men',
      price: 1999,
      description: 'Cozy hoodie for casual comfort',
      stock: 45,
      isActive: true,
    },
    {
      name: 'Kurti',
      category: 'Women',
      price: 1199,
      description: 'Traditional and modern kurti design',
      stock: 25,
      isActive: true,
    },
  ];

  try {
    // Check if products already exist
    const count = await Product.countDocuments();
    if (count === 0) {
      await Product.insertMany(products);
      console.log('✅ Products seeded successfully');
    } else {
      console.log('ℹ️ Products already exist, skipping seed');
    }
  } catch (error) {
    console.error('❌ Error seeding products:', error.message);
  }
};

/**
 * Create sample user accounts
 */
const seedUsers = async () => {
  const users = [
    {
      name: 'Admin User',
      email: 'admin@ecommerce.com',
      password: 'admin123',
      role: 'admin',
    },
    {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      role: 'user',
    },
    {
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: 'password123',
      role: 'user',
    },
  ];

  try {
    for (const userData of users) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        await User.create(userData);
        console.log(`✅ User ${userData.email} created`);
      }
    }
    console.log('✅ Users seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding users:', error.message);
  }
};

/**
 * Run all seed operations
 */
const seedDatabase = async () => {
  console.log('\n🌱 Seeding database...\n');
  await seedProducts();
  await seedUsers();
  console.log('\n✨ Seeding completed!\n');
};

module.exports = { seedDatabase, seedProducts, seedUsers };
