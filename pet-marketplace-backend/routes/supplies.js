const express = require('express');
const router = express.Router();
const Supply = require('../models/Supply');

// GET: /api/supplies
router.get('/', async (req, res) => {
  try {
    const items = await Supply.find();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch supplies' });
  }
});

// POST: create new supply (optional)
router.post('/', async (req, res) => {
  try {
    const supply = new Supply(req.body);
    await supply.save();
    res.json(supply);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create supply' });
  }
});

module.exports = router;
