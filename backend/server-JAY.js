require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { startReminderScheduler } = require('./utils/reminderScheduler');

const authRoutes = require('./routes/authRoutes');
const symptomRoutes = require('./routes/symptomRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const emergencyCallRoutes = require('./routes/emergencyCallRoutes');
const assistantRoutes = require('./routes/assistantRoutes');
const emergencyContactRoutes = require('./routes/emergencyContactRoutes');
const ambulanceRoutes = require('./routes/ambulanceRoutes');

const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.use(cors({ origin: allowedOrigins, credentials: false }));
app.use(express.json({ limit: '100kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(self), microphone=(self)');
  next();
});

app.get('/', (req, res) => {
  res.json({ message: 'Symptom Checker + Doctor Booking API is running.' });
});

app.use('/api/auth', authRoutes);
app.use('/api/symptoms', symptomRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/emergency-calls', emergencyCallRoutes);
app.use('/api/assistant', assistantRoutes);
app.use('/api/emergency-contacts', emergencyContactRoutes);
app.use('/api/ambulance-requests', ambulanceRoutes);

// Basic error handler (catches anything not handled in controllers)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  startReminderScheduler();
});
