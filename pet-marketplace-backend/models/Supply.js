const mongoose = require('mongoose');

const SupplySchema = new mongoose.Schema({
  name: String,
  price: Number,
  category: String,
  categoryId: Number,
  image: String,
  stock: Number,
  originalPrice: Number,
  discount: Number,
  rating: Number
}, { timestamps: true });

module.exports = mongoose.model('Supply', SupplySchema);
