const express = require("express");
const Payment = require("../models/Payment");
const Booking = require("../models/Booking");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");

const router = express.Router();

// 🔹 Demo Payment API – create payment record and return paymentId (processing type: demo)
router.post("/pay", async (req, res) => {
  try {
    const { bookingId, amount, method } = req.body;
    const payAmount = Number(amount) || 0;

    // Simulate processing delay (demo)
    await new Promise((r) => setTimeout(r, 1500));

    const paymentId = "DEMO_PAY_" + Date.now();

    let tutorId = null;
    let adminCommission = 0;
    let tutorAmount = payAmount;
    if (bookingId) {
      const booking = await Booking.findById(bookingId).populate("tutorId");
      if (booking?.tutorId?._id) {
        tutorId = booking.tutorId._id;
        adminCommission = Math.round(payAmount * 0.1);
        tutorAmount = payAmount - adminCommission;
      }
    }

    await Payment.create({
      amount: payAmount,
      currency: "INR",
      paymentId,
      bookingId: bookingId || null,
      tutorId,
      adminCommission,
      tutorAmount,
      payerName: req.body.payerName || null,
      payerEmail: req.body.payerEmail || null,
      notes: { method: method || "demo", processingType: "demo", demo: true },
    });

    res.json({
      success: true,
      paymentId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Payment failed" });
  }
});

// 🔹 Verify payment (demo – just check payment exists)
router.get("/verify/:paymentId", async (req, res) => {
  try {
    const payment = await Payment.findOne({ paymentId: req.params.paymentId });
    res.json({ verified: !!payment, payment: payment || null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ verified: false });
  }
});

// 🔹 Get payments for currently authenticated tutor
//    This allows tutors to view their own earnings and payout status.
router.get("/tutor", auth, async (req, res) => {
  try {
    // only tutors have tutorId stored on payment records
    const payments = await Payment.find({ tutorId: req.user._id }).sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching tutor payments" });
  }
});

// 🔹 Release payout (admin only)
router.put("/:id/release", auth, admin, async (req, res) => {
  try {
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      { payoutStatus: "released" },
      { new: true }
    );
    if (!payment) return res.status(404).json({ message: "Payment not found" });
    res.json({ success: true, payment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Release failed" });
  }
});

module.exports = router;
