const mongoose = require('mongoose');

const ambulanceRequestSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ambulanceType: { type: String, enum: ['Basic', 'ICU / ALS'], required: true },
    condition: { type: String, trim: true, maxlength: 200, default: '' },
    phone: { type: String, trim: true, maxlength: 25, required: true },
    location: {
      lat: { type: Number, min: -90, max: 90 },
      lng: { type: Number, min: -180, max: 180 },
    },
    status: { type: String, enum: ['Requested', 'Dispatched', 'Completed', 'Cancelled'], default: 'Requested' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AmbulanceRequest', ambulanceRequestSchema);
