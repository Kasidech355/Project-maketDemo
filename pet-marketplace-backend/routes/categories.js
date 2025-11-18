const express = require('express');
const router = express.Router();

// Get all categories
router.get('/', async (req, res) => {
  try {
    const categories = [
      { id: 1, name: 'สุนัข', icon: '🐕' },
      { id: 2, name: 'แมว', icon: '🐱' },
      { id: 3, name: 'นก', icon: '🐦' },
      { id: 4, name: 'ปลา', icon: '🐠' },
      { id: 5, name: 'อาหาร', icon: '🥘' },
      { id: 6, name: 'ของเล่น', icon: '🎾' },
      { id: 7, name: 'อุปกรณ์', icon: '🎒' },
      { id: 8, name: 'ยา/วิตามิน', icon: '💊' }
    ];

    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router; 