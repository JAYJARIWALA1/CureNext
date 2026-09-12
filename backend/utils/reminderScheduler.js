const cron = require('node-cron');
const Appointment = require('../models/Appointment');
const { sendMail, appointmentReminderEmail } = require('./emailService');

// Formats a Date as "YYYY-MM-DD" to match the string format the
// frontend sends for appointment.date (see Booking.jsx <input type="date">).
const toDateString = (d) => d.toISOString().split('T')[0];

// Finds every Confirmed appointment scheduled for tomorrow that
// hasn't had its reminder sent yet, emails the patient, and flags it
// so the reminder never goes out twice.
const runReminderCheck = async () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = toDateString(tomorrow);

  const dueAppointments = await Appointment.find({
    date: tomorrowStr,
    status: 'Confirmed',
    reminderSent: false,
  })
    .populate('patient', 'name email')
    .populate('doctor', 'name address');

  for (const appt of dueAppointments) {
    if (!appt.patient?.email) continue;

    const result = await sendMail({
      to: appt.patient.email,
      subject: 'Reminder: your appointment is tomorrow',
      html: appointmentReminderEmail({
        patientName: appt.patient.name,
        doctorName: appt.doctor?.name || 'your doctor',
        date: appt.date,
        timeSlot: appt.timeSlot,
        address: appt.doctor?.address,
        tokenNumber: appt.tokenNumber,
      }),
    });

    if (result.sent) {
      appt.reminderSent = true;
      await appt.save();
    }
  }

  if (dueAppointments.length > 0) {
    console.log(`[reminder] Checked ${dueAppointments.length} appointment(s) for tomorrow (${tomorrowStr}).`);
  }
};

// Starts the schedule: runs once daily at 9:00 AM server time.
// (Uses standard cron syntax: minute hour * * *)
const startReminderScheduler = () => {
  cron.schedule('0 9 * * *', () => {
    runReminderCheck().catch((err) => console.error('[reminder] Job failed:', err.message));
  });
  console.log('[reminder] Daily appointment reminder scheduler started (9:00 AM).');
};

module.exports = { startReminderScheduler, runReminderCheck };
