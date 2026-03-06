const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth'); 
const admin = require('../middleware/admin'); 
const Tutor = require('../models/Tutor');
const User = require('../models/user');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');

// Apply auth and admin middleware to all routes here
router.use(auth, admin);

/* ===== GET STATS ===== */ 
router.get("/stats", async (req, res) => {
  try {
    res.json({
      tutors: await Tutor.countDocuments(),
      students: await User.countDocuments({ role: "student" }),
      bookings: await Booking.countDocuments(),
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch stats" });
  }
});

/* ===== GET ALL STUDENTS ===== */
router.get("/students", async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).select('-password');
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: "Error fetching students" });
  }
});

/* ===== GET ALL BOOKINGS ===== */
router.get("/bookings", async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('studentId', 'name email')
      .populate('tutorId', 'name email');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Error fetching bookings" });
  }
});

/* ===== GET PAYMENTS / PAYOUTS ===== */
router.get('/payments', async (req, res) => {
  try {
    const payments = await Payment.find().populate('tutorId', 'name email');
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching payments' });
  }
});

/* ===== GET ALL TUTORS ===== */
router.get('/tutors', async (req, res) => {
  try {
    const tutors = await Tutor.find().select('-password'); // Exclude passwords
    res.json(tutors);
  } catch (err) {
    res.status(500).json({ message: "Error fetching tutors" });
  }
});

/* ===== GET SINGLE TUTOR FULL PROFILE ===== */
router.get("/tutors/:id", async (req, res) => {
  const tutor = await Tutor.findById(req.params.id);
  if (!tutor) return res.status(404).json({ message: "Tutor not found" });
  res.json(tutor);
});

/* ===== APPROVE / REJECT TUTOR ===== */
router.put("/tutors/:id/status", async (req, res) => {
  try {
    const { status } = req.body; // approved or rejected

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const isApproved = status === "approved";
    
    const tutor = await Tutor.findByIdAndUpdate(
      req.params.id, 
      { isApproved },
      { new: true }
    );

    if (!tutor) return res.status(404).json({ message: "Tutor not found" });

    res.json({ message: `Tutor ${status}`, tutor });
  } catch (err) {
    res.status(500).json({ message: "Failed to update tutor status" });
  }
});

/* ===== DELETE TUTOR ===== */
router.delete('/tutors/:id', async (req, res) => {
  try {
    await Tutor.findByIdAndDelete(req.params.id);
    res.json({ message: "Tutor removed successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting tutor" });
  }
});

/* ===== DELETE STUDENT ===== */
router.delete("/student/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Student removed successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting student" });
  }
});

/* ===== UPDATE BOOKING STATUS ===== */
router.put("/booking/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!["pending", "confirmed", "completed", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('studentId', 'name email').populate('tutorId', 'name email');

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    res.json({ message: `Booking ${status}`, booking });
  } catch (err) {
    res.status(500).json({ message: "Failed to update booking status" });
  }
});

/* ===== DELETE BOOKING ===== */
router.delete("/booking/:id", async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: "Booking removed successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting booking" });
  }
});

module.exports = router;