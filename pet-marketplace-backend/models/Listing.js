const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, minlength: 1 },
  description: { type: String, required: true, minlength: 1 },
  category_id: { type: Number, required: true },
  price: { type: Number, required: true },
  condition: { type: String, default: 'ใหม่' },
  location: { type: String, required: true },
  images: [{ url: String, is_primary: Boolean }],
  status: { type: String, enum: ['pending','approved','rejected','active'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Listing', listingSchema);
