const router = require("express").Router();
const Student = require("../models/Student");
const auth = require("../middleware/auth");

/* ===== CREATE / COMPLETE PROFILE ===== */
router.post("/complete", auth, async (req, res) => {
  try {
    const existing = await Student.findOne({ userId: req.user._id });
    if (existing) {
      return res.status(400).json({ message: "Profile already exists" });
    }

    const student = await Student.create({
      userId: req.user._id,
      ...req.body,
    });

    res.json(student);
  } catch (err) {
    res.status(500).json({ message: "Error creating profile" });
  }
});

/* ===== GET PROFILE ===== */
router.get("/profile/:userId", auth, async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.params.userId });
    if (!student) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.json(student);
  } catch (err) {
    res.status(500).json({ message: "Error fetching profile" });
  }
});

/* ===== UPDATE PROFILE ===== */
router.put("/profile/:userId", auth, async (req, res) => {
  try {
    const student = await Student.findOneAndUpdate(
      { userId: req.params.userId },
      { ...req.body, userId: req.params.userId },
      { new: true, upsert: true }
    );

    res.json(student);
  } catch (err) {
    res.status(500).json({ message: "Error updating profile" });
  }
});

module.exports = router;
