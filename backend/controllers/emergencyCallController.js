const EmergencyCall = require('../models/EmergencyCall');

// POST /api/emergency-calls (patient, protected)
// Creates a call request so admin/doctor side can see and join it.
const createCall = async (req, res) => {
  try {
    const { condition } = req.body;
    const roomId = `CareCompass-${(condition || 'consult').replace(/\s+/g, '')}-${Date.now()}`;

    const call = await EmergencyCall.create({
      patient: req.user.id,
      roomId,
      condition: condition || '',
    });

    res.status(201).json({ call });
  } catch (err) {
    res.status(500).json({ message: 'Failed to start video call.', error: err.message });
  }
};

// GET /api/emergency-calls (admin, protected)
// Returns calls from the last 2 hours that are still Waiting or
// Joined, so the admin dashboard can show a live "incoming calls" list.
const getActiveCalls = async (req, res) => {
  try {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const calls = await EmergencyCall.find({
      status: { $in: ['Waiting', 'Joined'] },
      createdAt: { $gte: twoHoursAgo },
    })
      .populate('patient', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({ calls });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch calls.', error: err.message });
  }
};

// PATCH /api/emergency-calls/:id/status (admin, protected)
// Body: { status: "Joined" | "Ended" }
const updateCallStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Joined', 'Ended'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status.' });
    }
    const call = await EmergencyCall.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!call) return res.status(404).json({ message: 'Call not found.' });
    res.json({ call });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update call.', error: err.message });
  }
};

module.exports = { createCall, getActiveCalls, updateCallStatus };
