const mongoose = require('mongoose')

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

    totalPrice: Number,

    shipping: {
      fullName: String,
      phone: String,
      address: String
    }
  },
  { timestamps: true }
)

module.exports = mongoose.model('Order', OrderSchema)
