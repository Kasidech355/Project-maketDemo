// routes/user.js
const express = require('express');
const router = express.Router();

const { authenticateToken } = require('../middleware/auth');
const User = require('../models/User');

// ===============================
// 📌 GET /api/user/me
// ===============================
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    res.json({ user });
  } catch (err) {
    console.error('/user/me error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===============================
// 📌 UPDATE /api/user/me
// ===============================
router.put('/me', authenticateToken, async (req, res) => {
  try {
    const { name, phone, avatar_url } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { name, phone, avatar_url },
      { new: true }
    ).select('-password');

    res.json({ user });
  } catch (err) {
    console.error('/user/me UPDATE error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===============================
// 📌 GET /api/user/favorites
// ===============================
router.get('/favorites', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .populate('favorites')
      .select('-password');

    res.json({ favorites: user.favorites });
  } catch (err) {
    console.error('/user/favorites error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===============================
// 📌 ADD FAVORITE
// ===============================
router.post('/favorites/:id', authenticateToken, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.userId, {
      $addToSet: { favorites: req.params.id },
    });

    res.json({ message: 'Added to favorites' });
  } catch (err) {
    console.error('/user/favorites ADD error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ===============================
// 📌 REMOVE FAVORITE
// ===============================
router.delete('/favorites/:id', authenticateToken, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.userId, {
      $pull: { favorites: req.params.id },
    });

    res.json({ message: 'Removed from favorites' });
  } catch (err) {
    console.error('/user/favorites DELETE error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
