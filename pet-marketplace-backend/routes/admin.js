const express = require('express');
const router = express.Router();

const { authenticateToken } = require('../middleware/auth');
const { isAdmin } = require('../middleware/isAdmin');

const User = require('../models/User');
const Listing = require('../models/Listing');
const Order = require('../models/Order');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const AdminAction = require('../models/AdminAction');

// ===============================
// 📌 GET /api/admin/stats (old)
// ===============================
router.get('/stats', authenticateToken, isAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalListings = await Listing.countDocuments();
    const pendingListings = await Listing.countDocuments({ status: 'pending' });

    res.json({ totalUsers, totalListings, pendingListings });
  } catch (err) {
    console.error('/admin/stats error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===============================
// ⭐ NEW: GET /api/admin/stats-advanced
// ===============================
router.get('/stats-advanced', authenticateToken, isAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalListings = await Listing.countDocuments();
    const pendingListings = await Listing.countDocuments({ status: 'pending' });
    const totalServices = await Service.countDocuments();
    const totalBookings = await Booking.countDocuments();

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const bookingsLast7Days = await Booking.countDocuments({
      createdAt: { $gte: sevenDaysAgo },
    });

    // ⭐ TOP 5 Services
    const topServicesRaw = await Booking.aggregate([
      { $group: { _id: "$serviceId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    const topServices = await Service.populate(topServicesRaw, {
      path: "_id",
      select: "name",
    });

    // ⭐ Latest 5 Bookings
    const latestBookings = await Booking.find()
      .populate("serviceId", "name")
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalUsers,
      totalListings,
      pendingListings,
      totalServices,
      totalBookings,
      bookingsLast7Days,
      topServices,
      latestBookings,
    });

  } catch (error) {
    console.error('/admin/stats-advanced error', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ====================================================
// ⭐ NEW: SALES STATS — รายได้ + การขายสินค้า
// ====================================================
router.get('/sales-stats', authenticateToken, isAdmin, async (req, res) => {
  try {
    // 🛒 1) จำนวนสินค้าที่ขายแล้ว
    const totalSales = await Listing.countDocuments({ status: 'sold' });

    // 💰 2) รายได้รวม
    const revenueAgg = await Listing.aggregate([
      { $match: { status: 'sold' } },
      { $group: { _id: null, total: { $sum: "$price" } } }
    ]);

    const totalRevenue = revenueAgg[0]?.total || 0;

    // 🕐 3) รายการขายล่าสุด
    const lastSales = await Listing.find({ status: 'sold' })
      .populate("user_id", "name email")
      .sort({ soldAt: -1 })
      .limit(5);

    // 📅 4) รายได้ย้อนหลัง 7 วัน
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const revenue7Days = await Listing.aggregate([
      {
        $match: {
          status: "sold",
          soldAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$soldAt" } },
          total: { $sum: "$price" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      totalSales,
      totalRevenue,
      lastSales,
      revenue7Days
    });

  } catch (error) {
    console.error("❌ SALES STATS ERROR:", error);
    res.status(500).json({ error: "โหลดข้อมูลยอดขายล้มเหลว" });
  }
});

// ===============================
// 📌 GET users
// ===============================
router.get('/users', authenticateToken, isAdmin, async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    res.json({ users });
  } catch (err) {
    console.error('/admin/users error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===============================
// 📌 Change role
// ===============================
router.put('/users/:id/role', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { role } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    await AdminAction.create({
      admin_id: req.user.userId,
      action: 'change_role',
      target_type: 'user',
      target_id: user._id,
      meta: { role }
    });

    res.json({ user });
  } catch (err) {
    console.error('/admin/users/:id/role error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===============================
// 📌 Ban user
// ===============================
router.put('/users/:id/ban', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { banned } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { banned: !!banned },
      { new: true }
    ).select('-password');

    await AdminAction.create({
      admin_id: req.user.userId,
      action: banned ? 'ban_user' : 'unban_user',
      target_type: 'user',
      target_id: user._id
    });

    res.json({ user });
  } catch (err) {
    console.error('/admin/users/:id/ban error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===============================
// 📌 GET listings
// ===============================
router.get('/listings', authenticateToken, isAdmin, async (req, res) => {
  try {
    const listings = await Listing.find().sort({ createdAt: -1 });
    res.json({ listings });
  } catch (err) {
    console.error('/admin/listings error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===============================
// 📌 approve listing
// ===============================
router.put('/listings/:id/approve', authenticateToken, isAdmin, async (req, res) => {
  try {
    const listing = await Listing.findByIdAndUpdate(
      req.params.id,
      { status: 'approved' },
      { new: true }
    );

    await AdminAction.create({
      admin_id: req.user.userId,
      action: 'approve_listing',
      target_type: 'listing',
      target_id: listing._id,
    });

    res.json({ listing });
  } catch (err) {
    console.error('/admin/listings/:id/approve error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===============================
// 📌 reject listing
// ===============================
router.put('/listings/:id/reject', authenticateToken, isAdmin, async (req, res) => {
  try {
    const listing = await Listing.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { new: true }
    );

    await AdminAction.create({
      admin_id: req.user.userId,
      action: 'reject_listing',
      target_type: 'listing',
      target_id: listing._id,
    });

    res.json({ listing });
  } catch (err) {
    console.error('/admin/listings/:id/reject error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===============================
// 📌 delete listing
// ===============================
router.delete('/listings/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    const deleted = await Listing.findByIdAndDelete(req.params.id);

    await AdminAction.create({
      admin_id: req.user.userId,
      action: 'delete_listing',
      target_type: 'listing',
      target_id: deleted?._id,
    });

    res.json({ message: 'Listing deleted' });
  } catch (err) {
    console.error('/admin/listings/:id DELETE error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===============================
// 📌 GET Orders
// ===============================
router.get('/orders', authenticateToken, isAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (err) {
    console.error('/admin/orders error:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// ===============================
// 📌 DELETE ORDER (Admin Only)
// ===============================
router.delete('/orders/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    const deleted = await Order.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({ message: "Order deleted successfully" });
  } catch (err) {
    console.error('DELETE /admin/orders/:id error:', err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
