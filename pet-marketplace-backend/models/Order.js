const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    items: [
      {
        id: String,
        name: String,
        price: Number,
        quantity: Number,
        image: String
      }
    ],

    totalPrice: { type: Number, required: true },

    shipping: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true }
    },

    // ⭐ สถานะคำสั่งซื้อ
    status: {
      type: String,
      enum: [
        'pending',      // สร้างคำสั่งซื้อ
        'paid',         // ชำระเงินแล้ว
        'processing',   // ร้านค้ากำลังเตรียมของ
        'shipped',      // ส่งแล้ว
        'delivered',    // ถึงลูกค้าแล้ว
        'completed',    // ปิดงาน/สำเร็จ
        'cancelled'     // ยกเลิก
      ],
      default: 'pending'
    },

    // ⭐ ใหม่! เลขพัสดุ
    trackingNumber: {
      type: String,
      default: null
    },

    // ⭐ ใหม่! บริษัทขนส่ง
    shippingProvider: {
      type: String,
      enum: [
        'flash',
        'kerry',
        'jt',
        'thailand-post',
        'best',
        'other'
      ],
      default: 'flash'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', OrderSchema);
