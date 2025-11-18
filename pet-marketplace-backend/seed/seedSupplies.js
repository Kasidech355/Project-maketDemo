const mongoose = require('mongoose')
require('dotenv').config()

const Supply = require('../models/Supply')

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/petmarket'

const sampleSupplies = [
  {
    name: 'อาหารสุนัขพรีเมียม 15kg',
    category: 'อาหาร',
    categoryId: 1,
    price: 1200,
    originalPrice: 1500,
    discount: 20,
    rating: 5,
    stock: 25,
    image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=400&h=400&fit=crop'
  },
  {
    name: 'บ้านแมวหลายชั้น',
    category: 'อุปกรณ์',
    categoryId: 3,
    price: 3500,
    rating: 4,
    stock: 8,
    image: 'https://images.unsplash.com/photo-1545529468-42764ef8c85f?w=400&h=400&fit=crop'
  },
  {
    name: 'ลูกบอลเชือกสำหรับสุนัข',
    category: 'ของเล่น',
    categoryId: 2,
    price: 250,
    rating: 4,
    stock: 50,
    image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400&h=400&fit=crop'
  },
  {
    name: 'เตียงนอนสุนัขขนาดใหญ่',
    category: 'ที่นอน',
    categoryId: 5,
    price: 1800,
    rating: 4,
    stock: 12,
    image: 'https://images.unsplash.com/photo-1583336663277-620dc1996580?w=400&h=400&fit=crop'
  }
]

async function seed() {
  try {
    await mongoose.connect(MONGO_URI)
    console.log('MongoDB connected')

    await Supply.deleteMany()
    console.log('ลบข้อมูลเก่าแล้ว')

    await Supply.insertMany(sampleSupplies)
    console.log('เพิ่มสินค้าตัวอย่างสำเร็จ 🎉')

    process.exit()
  } catch (err) {
    console.error(err)
    process.exit(1)
  }
}

seed()
