const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  tutorId: { type: mongoose.Schema.Types.ObjectId, required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, required: true },

  date: String,
  time: String,
  duration: String,
  subject: String,
  subSubject: String,

  amount: Number,

  status: {
    type: String,
    enum: ["pending", "confirmed", "completed", "cancelled"],
    default: "pending"
  },

  paymentId: String,

  /* Student profile info (denormalized for tutor view) */
  studentName: String,
  studentEmail: String,
  studentPhone: String,
  studentGrade: String,
  studentSchool: String,
  studentSubjects: [String],
  studentPreferredTime: String

}, { timestamps: true });

module.exports = mongoose.model("Booking", bookingSchema);
