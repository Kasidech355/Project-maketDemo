// middleware/isAdmin.js
const User = require('../models/User');

exports.isAdmin = async (req, res, next) => {
  try {
    if (!req.user || !req.user.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.role !== 'admin') return res.status(403).json({ error: 'Forbidden: Admins only' });
    req.user = user;
    next();
  } catch (err) {
    console.error('isAdmin error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};
