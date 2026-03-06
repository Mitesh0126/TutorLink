const mongoose = require("mongoose");

const TutorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  name: String,
  email: String,
  phone: String,
  address: String,
  qualification: String,
  subjects: [String],
  subSubjects: [String],
  price: Number,
  bio: String,
  profilePhoto: String,
  idProof: String,
  qualificationDoc: String,
  status: { type: String, default: "pending" },

  isApproved: {
    type: Boolean,
    default: false
  },

  // Tutor's available time slots (e.g. ["12:25 PM", "02:20 PM", "03:05 PM"])
  timeSlots: { type: [String], default: [] }
}, { timestamps: true });

module.exports = mongoose.model("Tutor", TutorSchema);
