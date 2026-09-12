const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    date: {
      type: String, // e.g. "2026-08-29"
      required: true,
    },
    timeSlot: {
      type: String, // e.g. "10:00 AM"
      required: true,
    },
    // Symptoms the patient reported when booking — carried over from
    // the symptom checker step so the doctor has context.
    reportedSymptoms: [String],
    predictedCondition: {
      type: String,
      default: '',
    },
    urgency: {
      type: String,
      enum: ['Mild', 'Moderate', 'Severe'],
      default: 'Mild',
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'],
      default: 'Pending',
    },
    // A simple per-doctor, per-day queue number (like a token you'd
    // get at a real clinic reception). Assigned only once the
    // appointment is confirmed, based on confirmation order.
    tokenNumber: {
      type: Number,
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
    // Tracks whether the automated day-before reminder email has
    // already gone out, so the cron job doesn't send it twice.
    reminderSent: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
