// models/AdminAction.js
const mongoose = require('mongoose');

const adminActionSchema = new mongoose.Schema({
  admin_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  target_type: { type: String }, // 'user' | 'listing' etc
  target_id: { type: mongoose.Schema.Types.ObjectId },
  meta: { type: Object, default: {} }
}, { timestamps: true });

module.exports = mongoose.model('AdminAction', adminActionSchema);
