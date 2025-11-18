const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { authenticateToken } = require('../middleware/auth');


// ==================================================================
// 📌 ADMIN: GET /api/orders  — ดึงคำสั่งซื้อทั้งหมด
// ==================================================================
router.get('/', authenticateToken, async (req, res) => {
  try {
    // ต้องเป็น admin เท่านั้น
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin only' });
    }

    const orders = await Order.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.json({ orders });

  } catch (err) {
    console.error('Admin fetch orders error:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});


// ==================================================================
// 📌 USER: GET /api/orders/my — คำสั่งซื้อของผู้ใช้คนปัจจุบัน
// ==================================================================
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.userId })
      .sort({ createdAt: -1 });

    res.json(orders);

  } catch (err) {
    console.error('Fetch my orders error:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});


// ==================================================================
// 📌 POST /api/orders — ผู้ใช้สร้างคำสั่งซื้อใหม่
// ==================================================================
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { items, totalPrice, shipping } = req.body;

    if (!items || !totalPrice || !shipping) {
      return res.status(400).json({ error: 'Missing order data' });
    }

    const order = new Order({
      userId: req.user.userId,
      items,
      totalPrice,
      shipping: {
        fullName: shipping.fullName,
        phone: shipping.phone,
        address: shipping.address
      }
    });

    await order.save();

    res.json({
      message: 'Order created successfully',
      order
    });

  } catch (err) {
    console.error('Order create error:', err);
    res.status(500).json({ error: 'Failed to create order' });
  }
});


module.exports = router;
