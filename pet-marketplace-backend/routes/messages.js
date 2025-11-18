const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get conversations for current user
router.get('/conversations', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT DISTINCT
        l.id as listing_id,
        l.title as listing_title,
        l.price as listing_price,
        CASE 
          WHEN l.user_id = $1 THEN other_user.id
          ELSE l.user_id
        END as other_user_id,
        CASE 
          WHEN l.user_id = $1 THEN other_user.name
          ELSE seller.name
        END as other_user_name,
        CASE 
          WHEN l.user_id = $1 THEN other_user.avatar_url
          ELSE seller.avatar_url
        END as other_user_avatar,
        last_message.message as last_message,
        last_message.created_at as last_message_time,
        last_message.sender_id = $1 as is_sent_by_me
      FROM messages m
      JOIN listings l ON m.listing_id = l.id
      JOIN users seller ON l.user_id = seller.id
      JOIN users other_user ON (
        CASE 
          WHEN l.user_id = $1 THEN m.sender_id = other_user.id
          ELSE m.receiver_id = other_user.id
        END
      )
      JOIN LATERAL (
        SELECT message, created_at, sender_id
        FROM messages m2
        WHERE m2.listing_id = l.id
          AND ((m2.sender_id = $1 AND m2.receiver_id = other_user.id) 
               OR (m2.sender_id = other_user.id AND m2.receiver_id = $1))
        ORDER BY created_at DESC
        LIMIT 1
      ) last_message ON true
      WHERE (m.sender_id = $1 OR m.receiver_id = $1)
      ORDER BY last_message.created_at DESC
    `, [req.user.id]);

    res.json({ conversations: result.rows });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get messages for a specific listing
router.get('/:listingId', authenticateToken, async (req, res) => {
  try {
    const { listingId } = req.params;

    // Check if user has permission to view messages
    const listingResult = await pool.query(
      'SELECT user_id FROM listings WHERE id = $1',
      [listingId]
    );

    if (listingResult.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const isOwner = listingResult.rows[0].user_id === req.user.id;

    // Get messages
    const result = await pool.query(`
      SELECT 
        m.*,
        sender.name as sender_name,
        sender.avatar_url as sender_avatar,
        receiver.name as receiver_name,
        receiver.avatar_url as receiver_avatar
      FROM messages m
      JOIN users sender ON m.sender_id = sender.id
      JOIN users receiver ON m.receiver_id = receiver.id
      WHERE m.listing_id = $1
        AND (m.sender_id = $2 OR m.receiver_id = $2 ${isOwner ? '' : 'OR m.sender_id = ' + listingResult.rows[0].user_id})
      ORDER BY m.created_at ASC
    `, [listingId, req.user.id]);

    res.json({ messages: result.rows });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Send message
router.post('/', authenticateToken, [
  body('listingId').isInt(),
  body('message').notEmpty().isLength({ max: 1000 }),
  body('receiverId').isInt()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { listingId, message, receiverId } = req.body;

    // Validate listing exists
    const listingResult = await pool.query(
      'SELECT user_id FROM listings WHERE id = $1',
      [listingId]
    );

    if (listingResult.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    // Validate receiver exists
    const receiverResult = await pool.query(
      'SELECT id FROM users WHERE id = $1',
      [receiverId]
    );

    if (receiverResult.rows.length === 0) {
      return res.status(404).json({ error: 'Receiver not found' });
    }

    // Insert message
    const result = await pool.query(`
      INSERT INTO messages (listing_id, sender_id, receiver_id, message)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [listingId, req.user.id, receiverId, message]);

    res.status(201).json({
      message: 'Message sent successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router; 