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
const serviceRoutes = require('./routes/services');
const bookingRoutes = require('./routes/bookings');
const userRoutes = require('./routes/user');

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
  message: { error: "Too many requests, try again later." },
});
app.use('/api/', limiter);

// ========================================
// 📂 Static uploads
// ========================================
const uploadsPath = path.join(__dirname, 'uploads');
console.log("🖼️ Static folder:", uploadsPath);

app.use(
  '/uploads',
  express.static(uploadsPath, {
    setHeaders: function (res, path) {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    }
  })
);

app.use('/api/uploads', express.static(uploadsPath));

// ========================================
// 🧭 API ROUTES
// ========================================
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/listings', listingRoutes);   // ⭐ สำคัญที่สุด อยู่ตำแหน่งถูกต้องแล้ว!
app.use('/api/messages', messageRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/supplies', supplyRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/bookings', bookingRoutes);

// ========================================
// 🏁 Root API
// ========================================
app.get('/api', (req, res) => {
  res.json({
    message: '🐾 Pet Marketplace API is running!',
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
      console.log(`✅ MongoDB connected`);
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📱 Frontend: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
      console.log(`🔗 API Base: http://localhost:${PORT}/api`);
      console.log(`🖼️ Uploads: http://localhost:${PORT}/uploads`);
      console.log(`🔑 JWT Secret: ${process.env.JWT_SECRET ? 'OK' : '❌ Missing'}`);
      console.log("====================================");
    });
  } catch (err) {
    console.error("❌ Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
};

startServer();
