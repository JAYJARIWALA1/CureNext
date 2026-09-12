const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true, // stored as bcrypt hash, never plain text
    },
    age: {
      type: Number,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other', 'Prefer not to say'],
    },
    phone: {
      type: String,
    },
    role: {
      type: String,
      enum: ['patient', 'admin'],
      default: 'patient',
    },
    emergencyContacts: [
      {
        name: { type: String, required: true, trim: true, maxlength: 80 },
        relationship: { type: String, required: true, trim: true, maxlength: 50 },
        phone: { type: String, required: true, trim: true, maxlength: 25 },
        email: { type: String, trim: true, lowercase: true, maxlength: 254 },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
