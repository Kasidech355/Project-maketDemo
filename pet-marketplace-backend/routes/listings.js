// ====================================================
// 🧩 IMPORTS
// ====================================================
const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Listing = require('../models/Listing');

const router = express.Router();

// ====================================================
// 🖼️ MULTER — การอัปโหลดรูป
// ====================================================
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '../uploads/listings');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

// ⭐ ต้องใช้ field name = "files" เพื่อให้ตรงกับ Nuxt
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error('อนุญาตเฉพาะ JPG, PNG, WEBP เท่านั้น'));
    }
    cb(null, true);
  }
});

// ====================================================
// 📸 ROUTE 1 — Upload images
// ====================================================
router.post('/upload', upload.array('files', 5), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'ไม่พบไฟล์รูปภาพ' });
    }

    const urls = req.files.map((f) => `/uploads/listings/${f.filename}`);

    res.json({
      message: 'อัปโหลดรูปสำเร็จ',
      urls
    });

  } catch (error) {
    console.error('❌ Upload error:', error);
    res.status(500).json({ error: 'อัปโหลดรูปผิดพลาด' });
  }
});

// ====================================================
// 🛍️ ROUTE 2 — Create new listing
// ====================================================
router.post(
  '/',
  authenticateToken,
  [
    body('title').notEmpty(),
    body('description').notEmpty(),
    body('price').isFloat({ min: 0 }),
    body('category_id').notEmpty(),
    body('location').notEmpty(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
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

      const userId = req.user.userId;

      const newListing = new Listing({
        user_id: userId,
        title,
        description,
        category_id,
        price,
        location,
        contact_name,
        contact_phone,
        condition: 'ผ่านการใช้งาน',
        images: images || [],
        status: 'active'
      });

      await newListing.save();

      res.json({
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
// 📌 ROUTE 3 — Get all listings
// ====================================================
router.get('/', async (req, res) => {
  try {
    const listings = await Listing.find().sort({ createdAt: -1 });
    res.json({ listings });
  } catch (error) {
    console.error('❌ Fetch listings error:', error);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการโหลดข้อมูล' });
  }
});

// ====================================================
// 📌 ROUTE 5 — Get listings created by the logged-in user
// ====================================================
router.get('/my/list', authenticateToken, async (req, res) => {
  try {
    const listings = await Listing.find({
      user_id: req.user.userId
    }).sort({ createdAt: -1 });

    res.json({ listings });
  } catch (error) {
    console.error("❌ Fetch my listings error:", error);
    res.status(500).json({ error: "โหลดประกาศล้มเหลว" });
  }
});

// ====================================================
// 📌 ROUTE 4 — Get listing by ID
// ====================================================
router.get('/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ message: 'ไม่พบประกาศนี้' });
    }

    res.json({ listing });
  } catch (error) {
    console.error('❌ Fetch listing error:', error);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการโหลดข้อมูล' });
  }
});

// ====================================================
// 🗑️ DELETE LISTING 
// ====================================================
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ error: 'ไม่พบประกาศนี้' });
    }

    if (req.user.role !== 'admin' && listing.user_id.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'ไม่มีสิทธิลบประกาศนี้' });
    }

    listing.images.forEach((img) => {
      const filename = img.split('/').pop();
      const filePath = path.join(__dirname, '../uploads/listings', filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    });

    await Listing.findByIdAndDelete(req.params.id);

    res.json({ message: 'ลบประกาศสำเร็จ' });

  } catch (error) {
    console.error('❌ Delete listing error:', error);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการลบประกาศ' });
  }
});

// ====================================================
// ✏️ UPDATE LISTING (Owner or Admin)
// ====================================================
router.put(
  '/:id',
  authenticateToken,
  upload.array('images', 5),
  async (req, res) => {
    try {
      const listing = await Listing.findById(req.params.id);

      if (!listing) {
        return res.status(404).json({ error: 'ไม่พบประกาศนี้' });
      }

      if (req.user.role !== 'admin' && listing.user_id.toString() !== req.user.userId) {
        return res.status(403).json({ error: 'ไม่มีสิทธิแก้ไขประกาศนี้' });
      }

      const { title, description, price, location } = req.body;

      listing.title = title ?? listing.title;
      listing.description = description ?? listing.description;
      listing.price = price ?? listing.price;
      listing.location = location ?? listing.location;

      if (req.files && req.files.length > 0) {
        listing.images.forEach((img) => {
          const filename = img.split('/').pop();
          const filePath = path.join(__dirname, '../uploads/listings', filename);
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        });

        const newImages = req.files.map((file) => `/uploads/listings/${file.filename}`);
        listing.images = newImages;
      }

      await listing.save();

      res.json({
        message: 'อัปเดตประกาศสำเร็จ',
        listing,
      });
    } catch (error) {
      console.error('❌ Update listing error:', error);
      res.status(500).json({ error: 'เกิดข้อผิดพลาดในการอัปเดตประกาศ' });
    }
  }
);

// ====================================================
// ⭐ MARK AS SOLD — อัปเดตเป็น "ขายแล้ว"
// ====================================================
router.put('/:id/mark-sold', authenticateToken, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ error: "ไม่พบประกาศนี้" });
    }

    // เฉพาะเจ้าของหรือแอดมิน
    if (req.user.role !== "admin" && listing.user_id.toString() !== req.user.userId) {
      return res.status(403).json({ error: "ไม่มีสิทธิดำเนินการนี้" });
    }

    listing.status = "sold";
    listing.soldAt = new Date();

    await listing.save();

    res.json({ message: "อัปเดตว่าสินค้าขายแล้วสำเร็จ", listing });

  } catch (error) {
    console.error("❌ Mark sold error:", error);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในการทำรายการ" });
  }
});

module.exports = router;
