const Doctor = require('../models/Doctor');

// GET /api/doctors?specialty=Dermatologist
const getDoctors = async (req, res) => {
  try {
    const { specialty } = req.query;
    const filter = specialty ? { specialty: new RegExp(specialty, 'i') } : {};
    const doctors = await Doctor.find(filter).sort({ rating: -1 });
    res.json({ doctors });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch doctors.', error: err.message });
  }
};

// GET /api/doctors/:id
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found.' });
    res.json({ doctor });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch doctor.', error: err.message });
  }
};

// POST /api/doctors (admin only) - add a new doctor
const createDoctor = async (req, res) => {
  try {
    const { name, specialty } = req.body;
    const duplicate = await Doctor.findOne({
      name: new RegExp(`^${String(name || '').trim()}$`, 'i'),
      specialty: new RegExp(`^${String(specialty || '').trim()}$`, 'i'),
    });
    if (duplicate) return res.status(409).json({ message: 'A doctor with this name already exists in this specialty.' });
    const doctor = await Doctor.create(req.body);
    res.status(201).json({ doctor });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create doctor.', error: err.message });
  }
};

module.exports = { getDoctors, getDoctorById, createDoctor };
