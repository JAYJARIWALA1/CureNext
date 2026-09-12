const mongoose = require('mongoose');

// A lightweight record of an emergency video-call request. This is
// what makes the video call feature actually work: when a patient
// starts one, it's logged here so the admin dashboard can show it in
// real time and let staff join the same room — instead of the
// patient opening a video room that nobody else knows exists.
const emergencyCallSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    roomId: {
      type: String,
      required: true,
    },
    condition: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Waiting', 'Joined', 'Ended'],
      default: 'Waiting',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EmergencyCall', emergencyCallSchema);
