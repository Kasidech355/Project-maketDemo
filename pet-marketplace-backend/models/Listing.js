const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  user_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },

  title: { 
    type: String, 
    required: true, 
    minlength: 1 
  },

  description: { 
    type: String, 
    required: true, 
    minlength: 1 
  },

  category_id: { 
    type: Number, 
    required: true 
  },

  price: { 
    type: Number, 
    required: true 
  },

  // ⭐ สินค้ามือสอง
  isSecondHand: { 
    type: Boolean, 
    default: true 
  },

  // ⭐ สภาพสินค้า
  condition: { 
    type: String,
    enum: ['ใหม่', 'สภาพดี', 'ผ่านการใช้งาน', 'เก่า'],
    default: 'ผ่านการใช้งาน'
  },

  location: { 
    type: String, 
    required: true 
  },

  // ⭐ เก็บ path รูปภาพ
  images: [{ 
    type: String 
  }],

  // ⭐ สถานะสินค้า
  status: { 
    type: String,
    enum: ['pending', 'approved', 'rejected', 'active', 'sold'],
    default: 'pending'
  },

  // ⭐ วันที่ขายสินค้า (ใช้สำหรับ Dashboard รายได้)
  soldAt: {
    type: Date
  }

}, { timestamps: true });

module.exports = mongoose.model('Listing', listingSchema);
