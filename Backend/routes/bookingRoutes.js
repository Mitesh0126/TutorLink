const express = require("express");
const Booking = require("../models/Booking");
const User = require("../models/user");
const auth = require("../middleware/auth");

const router = express.Router();

// Helper: get student profile info (from User + Student if exists)
async function getStudentInfo(studentId) {
  try {
    const user = await User.findById(studentId).select("name email");
    let studentProfile = null;
    try {
      const Student = require("../models/Student");
      studentProfile = await Student.findOne({ userId: studentId });
    } catch (e) {
      /* Student model may not exist */
    }
    return {
      studentName: user?.name || studentProfile?.name || "Unknown",
      studentEmail: user?.email || studentProfile?.email || "N/A",
      studentPhone: studentProfile?.phone || "N/A",
      studentGrade: studentProfile?.grade || "N/A",
      studentSchool: studentProfile?.school || "N/A",
      studentSubjects: studentProfile?.subjects || [],
      studentPreferredTime: studentProfile?.preferredTime || "N/A",
    };
  } catch (err) {
    return {
      studentName: "Unknown",
      studentEmail: "N/A",
      studentPhone: "N/A",
      studentGrade: "N/A",
      studentSchool: "N/A",
      studentSubjects: [],
      studentPreferredTime: "N/A",
    };
  }
}

// 🔹 Get booked slot times for a tutor on a date (confirmed + pending = locked)
router.get("/slots/:tutorId/:date", async (req, res) => {
  try {
    const { tutorId, date } = req.params;
    const bookings = await Booking.find({
      tutorId,
      date,
      status: { $in: ["confirmed", "pending"] },
    });
    const times = bookings.map((b) => b.timeSlot || b.time).filter(Boolean);
    res.json(times);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch slots" });
  }
});

// 🔹 Check if a slot is available
router.post("/check", async (req, res) => {
  try {
    const { tutorId, date, time } = req.body;
    const timeSlot = time;
    const existing = await Booking.findOne({
      tutorId,
      date,
      $or: [{ timeSlot }, { time: timeSlot }],
      status: { $in: ["confirmed", "pending"] },
    });
    res.json({ available: !existing });
  } catch (err) {
    console.error(err);
    res.status(500).json({ available: false });
  }
});

// 🔹 Create Temporary Booking (pending)
router.post("/", auth, async (req, res) => {
  try {
    const { tutorId, date, time, timeSlot, amount, subject } = req.body;
    const slot = timeSlot || time;
    const studentId = req.user && req.user._id;

    if (!tutorId || !studentId || !date || !slot) {
      return res.status(400).json({ message: "Missing tutorId, date or time" });
    }

    const existing = await Booking.findOne({
      tutorId,
      date,
      $or: [{ timeSlot: slot }, { time: slot }],
      status: { $in: ["confirmed", "pending"] },
    });

    if (existing) {
      return res.status(400).json({ message: "Slot already booked" });
    }

    const studentInfo = await getStudentInfo(studentId);

    const booking = await Booking.create({
      tutorId,
      studentId,
      date,
      time: slot,
      timeSlot: slot,
      amount: amount || 0,
      subject: subject || "",
      status: "pending",
      ...studentInfo,
    });

    res.json({ booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create booking" });
  }
});

router.post("/create", async (req, res) => {
  const { tutorId, date, timeSlot } = req.body;

  const existing = await Booking.findOne({
    tutorId,
    date,
    timeSlot,
    status: "confirmed",
  });

  if (existing) {
    return res.status(400).json({ message: "Slot already booked" });
  }

  const booking = await Booking.create(req.body);
  res.json(booking);
});


// 🔹 Get bookings for logged-in student
router.get("/student", auth, async (req, res) => {
  try {
    const studentId = req.user._id;
    const bookings = await Booking.find({ studentId })
      .populate("tutorId", "name email")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch bookings" });
  }
});

// 🔹 Get bookings for a tutor
router.get("/tutors/:tutorId", async (req, res) => {
  try {
    const bookings = await Booking.find({ tutorId: req.params.tutorId })
      .populate("studentId", "name email")
      .sort({ createdAt: -1 });

    // Enrich bookings from student profile when denormalized fields are missing
    const enriched = await Promise.all(
      bookings.map(async (b) => {
        const obj = b.toObject ? b.toObject() : b;
        const sid = obj.studentId?._id || obj.studentId;
        if (sid) {
          const info = await getStudentInfo(sid);
          obj.studentName = obj.studentName || info.studentName;
          obj.studentEmail = obj.studentEmail || info.studentEmail;
          obj.studentPhone = obj.studentPhone || info.studentPhone;
          obj.studentGrade = obj.studentGrade || info.studentGrade;
        }
        return obj;
      })
    );

    res.json(enriched);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch bookings" });
  }
});

// 🔹 Get booking by id (used by frontend payment page)
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id).populate("tutorId studentId");
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    res.json({ booking });
  } catch (err) {
    console.error("Error fetching booking by id", err);
    res.status(500).json({ message: "Server error" });
  }
});

// 🔹 Update booking status (e.g. cancel, confirm, complete by tutor)
router.put("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!["pending", "confirmed", "completed", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const booking = await Booking.findByIdAndUpdate(id, { status }, { new: true });
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    res.json({ booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update booking" });
  }
});


// 🔹 Confirm Booking after payment (slot locked)
router.post("/confirm", async (req, res) => {
  try {
    const { bookingId, paymentId } = req.body;
    if (!bookingId || !paymentId) {
      return res.status(400).json({ message: "bookingId and paymentId required" });
    }
    const booking = await Booking.findByIdAndUpdate(
      bookingId,
      { status: "confirmed", paymentId },
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    res.json({ success: true, booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to confirm booking" });
  }
});

module.exports = router;