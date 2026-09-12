const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    specialty: {
      type: String,
      required: true,
      // e.g. "General Physician", "Dermatologist", "Cardiologist"
      trim: true,
    },
    qualification: {
      type: String,
      default: 'MBBS',
    },
    experienceYears: {
      type: Number,
      default: 0,
    },
    fee: {
      type: Number,
      default: 300,
    },
    address: {
      type: String,
      default: 'Clinic address not provided',
    },
    // Simple weekly availability. Kept intentionally simple for MVP —
    // list of { day, slots: [times] }
    availability: [
      {
        day: {
          type: String,
          enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        },
        slots: [String], // e.g. ["10:00 AM", "11:00 AM", "4:00 PM"]
      },
    ],
    rating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    imageUrl: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Doctor', doctorSchema);
