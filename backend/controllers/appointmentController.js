const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { sendMail, bookingReceivedEmail, appointmentConfirmedEmail } = require('../utils/emailService');

const DAY_CODES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const toDateString = (d) => d.toISOString().split('T')[0];

// Scans forward from today (up to 14 days) through the doctor's
// weekly availability and returns the earliest date+slot that isn't
// already booked. Used by emergency "fast-track" booking so a Severe
// case doesn't have to manually pick a date/time.
const findNextAvailableSlot = async (doctorId, availability) => {
  for (let offset = 0; offset < 14; offset++) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    const dayCode = DAY_CODES[d.getDay()];
    const dayAvail = availability.find((a) => a.day === dayCode);
    if (!dayAvail || !dayAvail.slots?.length) continue;

    const dateStr = toDateString(d);
    for (const slot of dayAvail.slots) {
      // eslint-disable-next-line no-await-in-loop
      const clash = await Appointment.findOne({
        doctor: doctorId,
        date: dateStr,
        timeSlot: slot,
        status: { $in: ['Pending', 'Confirmed'] },
      });
      if (!clash) return { date: dateStr, timeSlot: slot };
    }
  }
  return null;
};

// Assigns the next token number for a doctor+date (same rule used by
// the normal admin-confirm flow), so fast-tracked and normal
// confirmations share one consistent numbering scheme.
const assignTokenNumber = async (doctorId, date) => {
  const priorConfirmedCount = await Appointment.countDocuments({
    doctor: doctorId,
    date,
    status: 'Confirmed',
  });
  return priorConfirmedCount + 1;
};

// POST /api/appointments (patient, protected)
// Body either:
//   { doctor, date, timeSlot, ... }            -> normal booking (Pending)
//   { doctor, fastTrack: true, ... }            -> emergency auto-booking
//     (date/timeSlot are computed automatically, appointment is
//     immediately Confirmed with a token number assigned)
const bookAppointment = async (req, res) => {
  try {
    const { doctor, fastTrack, reportedSymptoms, predictedCondition, urgency, notes } = req.body;
    let { date, timeSlot } = req.body;

    if (!doctor) {
      return res.status(400).json({ message: 'Doctor is required.' });
    }

    const doctorDoc = await Doctor.findById(doctor);
    if (!doctorDoc) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    if (fastTrack) {
      const slot = await findNextAvailableSlot(doctor, doctorDoc.availability || []);
      if (!slot) {
        return res.status(409).json({
          message: `No open slots with ${doctorDoc.name} in the next 14 days. Please use Call Ambulance or Video Consultation instead.`,
        });
      }
      date = slot.date;
      timeSlot = slot.timeSlot;
    } else {
      if (!date || !timeSlot) {
        return res.status(400).json({ message: 'Doctor, date and time slot are required.' });
      }
      // Prevent double-booking the same doctor/date/slot
      const clash = await Appointment.findOne({
        doctor,
        date,
        timeSlot,
        status: { $in: ['Pending', 'Confirmed'] },
      });
      if (clash) {
        return res.status(409).json({ message: 'This time slot is already booked. Please choose another.' });
      }
    }

    const appointment = await Appointment.create({
      patient: req.user.id,
      doctor,
      date,
      timeSlot,
      reportedSymptoms,
      predictedCondition,
      urgency,
      notes,
      // Fast-tracked emergency bookings skip the Pending/admin-review
      // step and are confirmed immediately, with a token assigned
      // right away.
      status: fastTrack ? 'Confirmed' : 'Pending',
      tokenNumber: fastTrack ? await assignTokenNumber(doctor, date) : null,
    });

    const patientUser = await User.findById(req.user.id);

    if (patientUser) {
      if (fastTrack) {
        sendMail({
          to: patientUser.email,
          subject: 'Emergency appointment confirmed',
          html: appointmentConfirmedEmail({
            patientName: patientUser.name,
            doctorName: doctorDoc.name,
            specialty: doctorDoc.specialty,
            date,
            timeSlot,
            address: doctorDoc.address,
            tokenNumber: appointment.tokenNumber,
            appointmentId: appointment._id.toString(),
          }),
        });
      } else {
        sendMail({
          to: patientUser.email,
          subject: 'Your appointment request has been received',
          html: bookingReceivedEmail({
            patientName: patientUser.name,
            doctorName: doctorDoc.name,
            date,
            timeSlot,
          }),
        });
      }
    }

    res.status(201).json({ appointment, doctor: doctorDoc });
  } catch (err) {
    res.status(500).json({ message: 'Failed to book appointment.', error: err.message });
  }
};

// GET /api/appointments/mine (patient, protected) - patient's own bookings
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user.id }).sort({ createdAt: -1 });
    const doctors = await Doctor.find({}).sort({ specialty: 1, rating: -1 });
    const fallbackDoctor = doctors.find((doctor) => doctor.specialty === 'General Physician') || doctors[0];

    for (const appointment of appointments) {
      const doctorExists = doctors.some((doctor) => doctor._id.equals(appointment.doctor));
      if (!doctorExists && fallbackDoctor) {
        appointment.doctor = fallbackDoctor._id;
        await appointment.save();
      }
    }

    await Appointment.populate(appointments, { path: 'doctor' });
    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch appointments.', error: err.message });
  }
};

const cancelMyAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({ _id: req.params.id, patient: req.user.id });
    if (!appointment) return res.status(404).json({ message: 'Appointment not found.' });
    if (['Cancelled', 'Completed'].includes(appointment.status)) {
      return res.status(400).json({ message: 'This appointment cannot be cancelled.' });
    }

    appointment.status = 'Cancelled';
    await appointment.save();
    res.json({ appointment });
  } catch (err) {
    res.status(500).json({ message: 'Failed to cancel appointment.', error: err.message });
  }
};

const rescheduleAppointment = async (req, res) => {
  try {
    const { date, timeSlot } = req.body;
    if (!date || !timeSlot) return res.status(400).json({ message: 'Date and time slot are required.' });

    const appointment = await Appointment.findOne({ _id: req.params.id, patient: req.user.id });
    if (!appointment) return res.status(404).json({ message: 'Appointment not found.' });
    if (['Cancelled', 'Completed'].includes(appointment.status)) {
      return res.status(400).json({ message: 'This appointment cannot be rescheduled.' });
    }

    const clash = await Appointment.findOne({
      _id: { $ne: appointment._id },
      doctor: appointment.doctor,
      date,
      timeSlot,
      status: { $in: ['Pending', 'Confirmed'] },
    });
    if (clash) return res.status(409).json({ message: 'This time slot is already booked. Please choose another.' });

    appointment.date = date;
    appointment.timeSlot = timeSlot;
    appointment.status = 'Pending';
    appointment.tokenNumber = null;
    appointment.reminderSent = false;
    await appointment.save();
    res.json({ appointment });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reschedule appointment.', error: err.message });
  }
};

// GET /api/appointments (admin, protected) - all bookings, for dashboard
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({})
      .populate('patient', 'name email phone')
      .populate('doctor', 'name specialty')
      .sort({ createdAt: -1 });
    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch appointments.', error: err.message });
  }
};

// PATCH /api/appointments/:id/status (admin, protected)
// Body: { status: "Confirmed" | "Cancelled" | "Completed" }
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['Pending', 'Confirmed', 'Cancelled', 'Completed'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'name email')
      .populate('doctor', 'name specialty address');

    if (!appointment) return res.status(404).json({ message: 'Appointment not found.' });

    // Assign a token number the first time an appointment is confirmed —
    // counts how many appointments for this doctor on this date were
    // already confirmed before this one, so tokens go out in order.
    if (status === 'Confirmed' && !appointment.tokenNumber) {
      const priorConfirmedCount = await Appointment.countDocuments({
        doctor: appointment.doctor._id,
        date: appointment.date,
        status: 'Confirmed',
      });
      appointment.tokenNumber = priorConfirmedCount + 1;
    }

    let replacement = null;
    if (status === 'Cancelled' && appointment.status === 'Confirmed') {
      const alternatives = await Doctor.find({
        specialty: appointment.doctor.specialty,
        _id: { $ne: appointment.doctor._id },
      }).sort({ rating: -1 });

      const appointmentDay = DAY_CODES[new Date(`${appointment.date}T00:00:00`).getDay()];
      replacement = alternatives.find((doctor) => doctor.availability?.some((day) => day.day === appointmentDay && day.slots?.includes(appointment.timeSlot))) || null;
      if (replacement) {
        appointment.doctor = replacement._id;
        appointment.status = 'Pending';
        appointment.tokenNumber = null;
        appointment.notes = `${appointment.notes || ''} Reassigned because the previous doctor became unavailable.`.trim();
      }
    }

    if (!replacement) appointment.status = status;
    await appointment.save();

    // Email the patient when their appointment gets confirmed.
    if (status === 'Confirmed' && appointment.patient?.email) {
      sendMail({
        to: appointment.patient.email,
        subject: 'Your appointment is confirmed',
        html: appointmentConfirmedEmail({
          patientName: appointment.patient.name,
          doctorName: appointment.doctor?.name || 'your doctor',
          specialty: appointment.doctor?.specialty,
          date: appointment.date,
          timeSlot: appointment.timeSlot,
          address: appointment.doctor?.address,
          tokenNumber: appointment.tokenNumber,
          appointmentId: appointment._id.toString(),
        }),
      });
    }

    res.json({ appointment, reassigned: Boolean(replacement), replacement });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update appointment.', error: err.message });
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  cancelMyAppointment,
  rescheduleAppointment,
  getAllAppointments,
  updateAppointmentStatus,
};
