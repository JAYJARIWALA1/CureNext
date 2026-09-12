const nodemailer = require('nodemailer');

// Reads SMTP config from .env. Using a plain Gmail account works fine
// for a demo — you need an "App Password" (not your normal Gmail
// password) since Gmail blocks basic auth for regular passwords.
// See: https://myaccount.google.com/apppasswords
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Sends an email and never throws — a failed email should not break
// the booking/confirm flow. Logs the error instead so it's visible
// in the server console during a demo.
const sendMail = async ({ to, subject, html }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('[email] EMAIL_USER/EMAIL_PASS not set in .env — skipping email send.');
    return { skipped: true };
  }

  try {
    await transporter.sendMail({
      from: `"CareCompass" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`[email] Sent "${subject}" to ${to}`);
    return { sent: true };
  } catch (err) {
    console.error('[email] Failed to send:', err.message);
    return { sent: false, error: err.message };
  }
};

// ---- Templates ----

const bookingReceivedEmail = ({ patientName, doctorName, date, timeSlot }) => `
  <div style="font-family: sans-serif; max-width: 480px;">
    <h2 style="color:#0F6E63;">Appointment requested</h2>
    <p>Hi ${patientName},</p>
    <p>Your appointment request with <strong>${doctorName}</strong> on
    <strong>${date}</strong> at <strong>${timeSlot}</strong> has been received
    and is pending confirmation.</p>
    <p>We'll email you again once it's confirmed.</p>
    <p style="color:#888; font-size:12px;">— CareCompass</p>
  </div>
`;

const appointmentConfirmedEmail = ({ patientName, doctorName, specialty, date, timeSlot, address, tokenNumber, appointmentId }) => `
  <div style="font-family: sans-serif; max-width: 480px;">
    <h2 style="color:#0F6E63;">Appointment confirmed ✓</h2>
    <p>Hi ${patientName},</p>
    <p>Your appointment has been <strong>confirmed</strong>. Details below:</p>
    <table style="border-collapse: collapse; width: 100%; margin: 12px 0;">
      <tr><td style="padding:6px 0; color:#666;">Doctor</td><td style="padding:6px 0;"><strong>${doctorName}</strong>${specialty ? ` (${specialty})` : ''}</td></tr>
      <tr><td style="padding:6px 0; color:#666;">Date</td><td style="padding:6px 0;"><strong>${date}</strong></td></tr>
      <tr><td style="padding:6px 0; color:#666;">Time slot</td><td style="padding:6px 0;"><strong>${timeSlot}</strong></td></tr>
      ${tokenNumber ? `<tr><td style="padding:6px 0; color:#666;">Token / Slot No.</td><td style="padding:6px 0;"><strong>#${tokenNumber}</strong></td></tr>` : ''}
      <tr><td style="padding:6px 0; color:#666;">Clinic address</td><td style="padding:6px 0;"><strong>${address || 'Will be shared by the clinic'}</strong></td></tr>
      ${appointmentId ? `<tr><td style="padding:6px 0; color:#666;">Booking reference</td><td style="padding:6px 0; font-family:monospace;">${appointmentId}</td></tr>` : ''}
    </table>
    <p>Please arrive 10 minutes early and mention your token number at reception.</p>
    <p style="color:#888; font-size:12px;">— CareCompass</p>
  </div>
`;

const appointmentReminderEmail = ({ patientName, doctorName, date, timeSlot, address, tokenNumber }) => `
  <div style="font-family: sans-serif; max-width: 480px;">
    <h2 style="color:#B27A22;">Reminder: appointment tomorrow</h2>
    <p>Hi ${patientName},</p>
    <p>This is a reminder that you have an appointment with
    <strong>${doctorName}</strong> tomorrow, <strong>${date}</strong> at
    <strong>${timeSlot}</strong>.</p>
    ${tokenNumber ? `<p>Your token number: <strong>#${tokenNumber}</strong></p>` : ''}
    ${address ? `<p>Clinic address: <strong>${address}</strong></p>` : ''}
    <p style="color:#888; font-size:12px;">— CareCompass</p>
  </div>
`;

module.exports = {
  sendMail,
  bookingReceivedEmail,
  appointmentConfirmedEmail,
  appointmentReminderEmail,
};
