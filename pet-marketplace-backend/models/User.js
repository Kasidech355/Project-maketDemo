// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  phone: { type: String },
  favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Listing' }],
  avatar_url: { type: String, default: '' },
  role: { type: String, enum: ['user','admin'], default: 'user' },
  banned: { type: Boolean, default: false }   // 🔥 เพิ่มตรงนี้
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
