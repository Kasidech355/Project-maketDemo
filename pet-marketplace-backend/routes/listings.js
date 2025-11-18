// ====================================================
// 🧩 IMPORTS
// ====================================================
const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Listing = require('../models/Listing'); // ✅ ใช้ MongoDB Model

const router = express.Router();

// ====================================================
// 🖼️ MULTER — ตั้งค่าการอัปโหลดรูป
// ====================================================
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '../uploads/listings');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.mimetype)) {
      return cb(new Error('อนุญาตเฉพาะไฟล์ JPG, PNG, หรือ WEBP เท่านั้น'));
    }
    cb(null, true);
  }
});

// ====================================================
// 📸 ROUTE 1: อัปโหลดรูปภาพ
// ====================================================
router.post('/upload', upload.array('images', 5), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'ไม่พบรูปภาพสำหรับอัปโหลด' });
    }

    const urls = req.files.map(
      (file) => `${req.protocol}://${req.get('host')}/uploads/listings/${file.filename}`
    );

    console.log('🟢 Uploaded images:', urls);

    res.status(200).json({
      message: 'อัปโหลดรูปสำเร็จ',
      count: req.files.length,
      urls
    });
  } catch (error) {
    console.error('❌ Upload error:', error);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการอัปโหลดรูป' });
  }
});

// ====================================================
// 🛍️ ROUTE 2: สร้างประกาศใหม่ (MongoDB version)
// ====================================================
router.post(
  '/',
  authenticateToken,
  [
    body('title').notEmpty().withMessage('กรุณากรอกชื่อสินค้า'),
    body('description').notEmpty().withMessage('กรุณากรอกรายละเอียดสินค้า'),
    body('price').isFloat({ min: 0 }).withMessage('ราคาต้องเป็นตัวเลข'),
    body('category_id').notEmpty().withMessage('กรุณาเลือกหมวดหมู่'),
    body('location').notEmpty().withMessage('กรุณากรอกสถานที่'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log('❌ Validation errors:', errors.array());
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        title,
        description,
        category_id,
        price,
        location,
        contact_name,
        contact_phone,
        images
      } = req.body;

      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized: missing user ID' });
      }

      const newListing = new Listing({
        user_id: userId,
        title,
        description,
        category_id,
        price,
        location,
        contact_name,
        contact_phone,
        condition: 'used',
        images: (images || []).map((url, i) => ({
          url,
          is_primary: i === 0
        })),
        status: 'pending'
      });

      await newListing.save();

      console.log('✅ Created listing:', newListing._id);

      res.status(201).json({
        message: 'ลงประกาศสำเร็จ',
        listing: newListing
      });
    } catch (error) {
      console.error('❌ Create listing error:', error);
      res.status(500).json({ error: 'เกิดข้อผิดพลาดในเซิร์ฟเวอร์' });
    }
  }
);

// ====================================================
// 🧾 ROUTE 3: ดึงประกาศทั้งหมด
// ====================================================
router.get('/', async (req, res) => {
  try {
    const listings = await Listing.find().sort({ createdAt: -1 });
    res.json({ listings });
  } catch (error) {
    console.error('❌ Fetch listings error:', error);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูล' });
  }
});

// ====================================================
// 🧾 ROUTE 4: ดึงประกาศเดี่ยว
// ====================================================
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
      return res.status(404).json({ message: 'ไม่พบประกาศนี้' });
    }

    res.json({ listing });
  } catch (error) {
    console.error('❌ Fetch listing error:', error);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูล' });
  }
});

module.exports = router;
