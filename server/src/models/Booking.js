const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    asset: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
    quantity: { type: Number, required: true, min: 1 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'returned', 'overdue'],
      default: 'pending',
    },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rejectionReason: { type: String },
    returnedAt: { type: Date },
    notes: { type: String },
    overdueDays: { type: Number, default: 0 },
    overduePenalty: { type: Number, default: 0 }, // ₹100 per overdue day
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
