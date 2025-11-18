const express = require('express');
const router = express.Router();

const { authenticateToken } = require('../middleware/auth');
const { isAdmin } = require('../middleware/isAdmin');

const User = require('../models/User');
const Listing = require('../models/Listing');
const Order = require('../models/Order');          // ✅ ต้องมี
const AdminAction = require('../models/AdminAction');

// ===============================
// 📌 GET /api/admin/stats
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
// 📌 GET /api/admin/users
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
// 📌 PUT /api/admin/users/:id/role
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
// 📌 PUT /api/admin/users/:id/ban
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
// 📌 GET /api/admin/listings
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
// 📌 APPROVE listing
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
      target_id: listing._id
    });

    res.json({ listing });
  } catch (err) {
    console.error('/admin/listings/:id/approve error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===============================
// 📌 REJECT listing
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
      target_id: listing._id
    });

    res.json({ listing });
  } catch (err) {
    console.error('/admin/listings/:id/reject error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===============================
// 📌 DELETE listing
// ===============================
router.delete('/listings/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    const listing = await Listing.findByIdAndDelete(req.params.id);

    await AdminAction.create({
      admin_id: req.user.userId,
      action: 'delete_listing',
      target_type: 'listing',
      target_id: listing?._id
    });

    res.json({ message: 'Listing deleted' });
  } catch (err) {
    console.error('/admin/listings/:id DELETE error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===============================
// ⭐ NEW: GET ALL ORDERS (ADMIN)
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

module.exports = router;
