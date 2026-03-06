const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  paymentId: { type: String },
  payerName: { type: String },
  payerEmail: { type: String },
  recipient: { type: String, default: 'admin' },
  notes: { type: Object },
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  tutorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  adminCommission: { type: Number, default: 0 },
  tutorAmount: { type: Number, default: 0 },
  payoutStatus: { type: String, enum: ['pending', 'released'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
