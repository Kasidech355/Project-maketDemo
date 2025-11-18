const express = require("express");
const router = express.Router();
const Booking = require("../models/Booking");

// POST — บันทึกการจอง
router.post("/", async (req, res) => {
  try {
    const booking = new Booking(req.body);
    await booking.save();
    res.json({ message: "Booking saved", booking });
  } catch (error) {
    res.status(400).json({ error: "Invalid booking data", details: error.message });
  }
});

// GET — ดึงรายการจองทั้งหมด (ใช้ในหน้า Admin ในอนาคต)
router.get("/", async (req, res) => {
  try {
    const bookings = await Booking.find().populate("serviceId");
    res.json({ bookings });
  } catch (error) {
    res.status(500).json({ error: "Failed to load bookings" });
  }
});

// DELETE — ลบข้อมูลการจอง (สำหรับ admin)
router.delete("/:id", async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: "Booking deleted" });
  } catch {
    res.status(400).json({ error: "Failed to delete booking" });
  }
});

module.exports = router;
