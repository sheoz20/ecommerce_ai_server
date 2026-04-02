const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import database connection
const { connectDB } = require('./db/connection');

// Import middleware
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Import routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');

// Import seed function
const { seedDatabase } = require('./utils/seedData');

// Initialize Express app
const app = express();

// Connect to database
connectDB();

// CORS Configuration
const corsOptions = {
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware (development only)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
    next();
  });
}

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);

// Root route - HTML Documentation Page
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>E-commerce API Server</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }
        .container {
          background: rgba(255, 255, 255, 0.95);
          border-radius: 20px;
          padding: 40px;
          max-width: 800px;
          width: 100%;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }
        h1 {
          color: #333;
          text-align: center;
          margin-bottom: 10px;
          font-size: 2.5rem;
        }
        .subtitle {
          text-align: center;
          color: #666;
          margin-bottom: 30px;
        }
        .status {
          display: inline-block;
          background: #4CAF50;
          color: white;
          padding: 8px 20px;
          border-radius: 20px;
          font-weight: 600;
          margin-bottom: 30px;
        }
        .section {
          margin-bottom: 30px;
        }
        .section h2 {
          color: #667eea;
          margin-bottom: 15px;
          font-size: 1.3rem;
        }
        .endpoint {
          background: #f8f9fa;
          border-left: 4px solid #667eea;
          padding: 15px;
          margin-bottom: 10px;
          border-radius: 0 8px 8px 0;
        }
        .endpoint code {
          background: #333;
          color: #fff;
          padding: 4px 8px;
          border-radius: 4px;
          font-family: 'Courier New', monospace;
        }
        .endpoint .method {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 4px;
          font-size: 0.8rem;
          font-weight: 600;
          margin-right: 10px;
        }
        .method.get { background: #61affe; color: white; }
        .method.post { background: #49cc90; color: white; }
        .method.put { background: #fca130; color: white; }
        .method.delete { background: #f93e3e; color: white; }
        .footer {
          text-align: center;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #eee;
          color: #666;
        }
        .links {
          display: flex;
          justify-content: center;
          gap: 20px;
          margin-top: 20px;
        }
        .links a {
          color: #667eea;
          text-decoration: none;
          font-weight: 600;
        }
        .links a:hover {
          text-decoration: underline;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🚀 E-commerce API Server</h1>
        <p class="subtitle">Backend API for Fashion Hub E-commerce Application</p>
        
        <div style="text-align: center;">
          <span class="status">✅ Server Running</span>
        </div>

        <div class="section">
          <h2>📋 API Endpoints</h2>
          
          <div class="endpoint">
            <span class="method get">GET</span>
            <code>/api/health</code>
            <p style="margin-top: 8px; color: #666;">Check server health status</p>
          </div>

          <div class="endpoint">
            <span class="method get">GET</span>
            <code>/api/products</code>
            <p style="margin-top: 8px; color: #666;">Get all products (optional: ?category=Men)</p>
          </div>

          <div class="endpoint">
            <span class="method get">GET</span>
            <code>/api/products/:id</code>
            <p style="margin-top: 8px; color: #666;">Get single product by ID</p>
          </div>

          <div class="endpoint">
            <span class="method post">POST</span>
            <code>/api/auth/register</code>
            <p style="margin-top: 8px; color: #666;">Register new user (name, email, password)</p>
          </div>

          <div class="endpoint">
            <span class="method post">POST</span>
            <code>/api/auth/login</code>
            <p style="margin-top: 8px; color: #666;">User login (email, password)</p>
          </div>

          <div class="endpoint">
            <span class="method get">GET</span>
            <code>/api/cart</code>
            <p style="margin-top: 8px; color: #666;">Get user cart (requires JWT token)</p>
          </div>
        </div>

        <div class="section">
          <h2>🔧 Server Info</h2>
          <p><strong>Version:</strong> 1.0.0</p>
          <p><strong>Environment:</strong> ${process.env.NODE_ENV || 'development'}</p>
          <p><strong>Timestamp:</strong> ${new Date().toISOString()}</p>
        </div>

        <div class="footer">
          <p>Built with Express.js + MongoDB</p>
          <div class="links">
            <a href="http://localhost:3000">🛍️ Open Frontend</a>
            <a href="/api/health">💓 Health Check</a>
            <a href="/api/products">📦 Products API</a>
          </div>
        </div>
      </div>
    </body>
    </html>
  `);
});

// 404 Handler
app.use(notFound);

// Global Error Handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, async () => {
  console.log(`\n🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`📡 API URL: http://localhost:${PORT}`);
  console.log(`🔗 Client URL: ${process.env.CLIENT_URL || 'http://localhost:3000'}\n`);

  // Seed database with initial data
  await seedDatabase();
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err.message);
  // Close server & exit process
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Process terminated');
  });
});

module.exports = app;
