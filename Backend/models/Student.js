const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: String,
  email: String,
  phone: String,
  grade: String,
  school: String,
  subjects: [String],
  preferredTime: String,
  timezone: String,
}, { timestamps: true });

module.exports = mongoose.model("Student", studentSchema);
