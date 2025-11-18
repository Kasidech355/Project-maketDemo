const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// ====================================================
// 🖼️ MULTER — ตั้งค่าการอัปโหลดรูป
// ====================================================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/listings');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) cb(null, true);
  else cb(new Error('อนุญาตเฉพาะไฟล์ JPG, PNG, WEBP เท่านั้น'), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// ====================================================
// 📸 1. อัปโหลดหลายรูป (ใช้ใน frontend sell-item.vue)
// ====================================================
// ✅ เอา authenticateToken ออกก่อน เพื่อให้ทดสอบง่าย (เพิ่มกลับภายหลังได้)
router.post('/listings/upload', upload.array('images', 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'ไม่พบไฟล์ที่อัปโหลด' });
    }

    // ✅ คืน URL ที่เปิดดูได้จริง
    const urls = req.files.map((file) => {
      return `${req.protocol}://${req.get('host')}/uploads/listings/${file.filename}`;
    });

    console.log('🟢 Uploaded:', urls);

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
// 🖼️ 2. อัปโหลดรูปเดียว (optional)
// ====================================================
router.post('/upload/single', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'ไม่พบไฟล์' });

    const url = `${req.protocol}://${req.get('host')}/uploads/listings/${req.file.filename}`;
    res.json({
      message: 'อัปโหลดรูปเดี่ยวสำเร็จ',
      url
    });
  } catch (error) {
    console.error('❌ Single upload error:', error);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการอัปโหลดรูป' });
  }
});

module.exports = router;
