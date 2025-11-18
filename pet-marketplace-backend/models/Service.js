const mongoose = require("mongoose");

const ServiceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  icon: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: String, required: true },
  duration: { type: String, required: true },
  location: { type: String, required: true },
  rating: { type: Number, default: 5 },
  reviews: { type: Number, default: 0 },
  image: { type: String, required: true },
});

module.exports = mongoose.model("Service", ServiceSchema);
