// ========================================
// ✅ Load Environment Variables
// ========================================
require('dotenv').config();
require('express-async-errors');

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');
const connectDB = require('./config/database');

// Routes
const authRoutes = require('./routes/auth');
const listingRoutes = require('./routes/listings');
const messageRoutes = require('./routes/messages');
const uploadRoutes = require('./routes/upload');
const adminRoutes = require('./routes/admin');
const categoryRoutes = require('./routes/categories');
const orderRoutes = require('./routes/orders');
const supplyRoutes = require('./routes/supplies');

// ⭐ NEW (A) Services Routes
const serviceRoutes = require('./routes/services');

// ⭐ NEW (B) Booking Routes
const bookingRoutes = require('./routes/bookings');

const app = express();
const PORT = process.env.PORT || 3001;

// ========================================
// ⚙️ Middleware
// ========================================
app.use(helmet());
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('dev'));

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })
);

// ========================================
// 🔐 Rate Limiter
// ========================================
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { error: "Too many requests, please try again later." },
});
app.use('/api/', limiter);

// ========================================
// 📂 Static uploads
// ========================================
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ========================================
// 🧭 API ROUTES (ต้องมาก่อน 404)
// ========================================

// AUTH
app.use('/api/auth', (req, res, next) => {
  console.log(`🔐 [AUTH ROUTE] ${req.method} ${req.originalUrl}`);
  next();
}, authRoutes);

// LISTINGS
app.use('/api/listings', listingRoutes);

// MESSAGES
app.use('/api/messages', messageRoutes);

// CATEGORIES
app.use('/api/categories', categoryRoutes);

// ORDERS
app.use('/api/orders', orderRoutes);

// UPLOAD
app.use('/api/upload', uploadRoutes);

// ADMIN
app.use('/api/admin', adminRoutes);

// SUPPLIES
app.use('/api/supplies', supplyRoutes);

// ⭐ (A) SERVICES API
app.use('/api/services', serviceRoutes);

// ⭐ (B) BOOKINGS API
app.use('/api/bookings', bookingRoutes);

// ========================================
// 🏁 Root
// ========================================
app.get('/api', (req, res) => {
  res.json({
    message: '🐾 Pet Marketplace API is running smoothly!',
    uptime: process.uptime(),
  });
});

// ========================================
// 🚫 404 Handler
// ========================================
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ========================================
// 💥 Global Error Handler
// ========================================
app.use((err, req, res, next) => {
  console.error("❌ Server Error:", err.stack);
  res.status(500).json({
    error: "Internal Server Error",
    message: process.env.NODE_ENV === "development" ? err.message : "Something went wrong",
  });
});

// ========================================
// 🚀 Start Server
// ========================================
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log("====================================");
      console.log(`✅ MongoDB connected successfully`);
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📱 Frontend: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
      console.log(`🔗 API Base: http://localhost:${PORT}/api`);
      console.log(`🖼️ Uploads: http://localhost:${PORT}/uploads`);
      console.log(`🔑 JWT Secret loaded: ${process.env.JWT_SECRET ? '✅ OK' : '❌ MISSING'}`);
      console.log("====================================");
    });
  } catch (err) {
    console.error("❌ Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
};

startServer();
