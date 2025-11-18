const express = require("express");
const router = express.Router();
const Service = require("../models/Service");

// GET — ดึงบริการทั้งหมด
router.get("/", async (req, res) => {
  try {
    const services = await Service.find();
    res.json({ services });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST — เพิ่มบริการใหม่
router.post("/", async (req, res) => {
  try {
    const newService = new Service(req.body);
    await newService.save();
    res.json({ message: "Service created", service: newService });
  } catch (error) {
    res.status(400).json({ error: "Invalid data" });
  }
});

// PUT — แก้ไขบริการ
router.put("/:id", async (req, res) => {
  try {
    const updated = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: "Service updated", service: updated });
  } catch (error) {
    res.status(400).json({ error: "Update failed" });
  }
});

// DELETE — ลบบริการ
router.delete("/:id", async (req, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.json({ message: "Service deleted" });
  } catch (error) {
    res.status(400).json({ error: "Delete failed" });
  }
});

module.exports = router;
