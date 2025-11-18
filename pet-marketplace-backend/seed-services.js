const mongoose = require("mongoose");
const Service = require("./models/Service");

mongoose.connect("mongodb://127.0.0.1:27017/petmarket");

async function seed() {
  await Service.deleteMany();

  await Service.insertMany([
    {
      name: "อาบน้ำ-ตัดขน",
      icon: "✂️",
      description: "บริการอาบน้ำและตัดขนสำหรับสัตว์เลี้ยง",
      price: "300-800 บาท",
      duration: "1-2 ชั่วโมง",
      location: "ทุกสาขา",
      rating: 5,
      reviews: 127,
      image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400"
    },
    {
      name: "ตรวจสุขภาพ",
      icon: "🩺",
      description: "ตรวจสุขภาพเบื้องต้นโดยสัตวแพทย์",
      price: "500-1,500 บาท",
      duration: "30-60 นาที",
      location: "คลินิกสัตวแพทย์",
      rating: 5,
      reviews: 89,
      image: "https://images.unsplash.com/photo-1516467508483-a7212febe31a?w=400"
    },
    {
      name: "ฝากเลี้ยง",
      icon: "🏠",
      description: "บริการฝากเลี้ยงสัตว์เลี้ยง",
      price: "200-500 บาท/วัน",
      duration: "รายวัน",
      location: "ศูนย์ฝากเลี้ยง",
      rating: 4,
      reviews: 156,
      image: "https://images.unsplash.com/photo-1583336663277-620dc1996580?w=400"
    }
  ]);

  console.log("✔ Seed completed");
  process.exit();
}

seed();
