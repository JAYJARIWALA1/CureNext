const AmbulanceRequest = require('../models/AmbulanceRequest');
const User = require('../models/User');

const createRequest = async (req, res) => {
  try {
    const { ambulanceType, condition, phone, location } = req.body;
    if (!['Basic', 'ICU / ALS'].includes(ambulanceType)) return res.status(400).json({ message: 'Choose a valid ambulance type.' });
    const user = await User.findById(req.user.id).select('phone');
    const contactPhone = String(phone || user?.phone || '').trim();
    if (!contactPhone) return res.status(400).json({ message: 'Phone number is required for ambulance dispatch.' });

    const request = await AmbulanceRequest.create({
      patient: req.user.id,
      ambulanceType,
      condition: condition || '',
      phone: contactPhone,
      location: location && Number.isFinite(Number(location.lat)) && Number.isFinite(Number(location.lng))
        ? { lat: Number(location.lat), lng: Number(location.lng) }
        : undefined,
    });
    res.status(201).json({ request });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create ambulance request.', error: err.message });
  }
};

const getActiveRequests = async (req, res) => {
  try {
    const requests = await AmbulanceRequest.find({ status: { $in: ['Requested', 'Dispatched'] } })
      .populate('patient', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ requests });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch ambulance requests.', error: err.message });
  }
};

const updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Dispatched', 'Completed', 'Cancelled'].includes(status)) return res.status(400).json({ message: 'Invalid status.' });
    const request = await AmbulanceRequest.findByIdAndUpdate(req.params.id, { status }, { new: true })
      .populate('patient', 'name email phone');
    if (!request) return res.status(404).json({ message: 'Ambulance request not found.' });
    res.json({ request });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update ambulance request.', error: err.message });
  }
};

module.exports = { createRequest, getActiveRequests, updateRequestStatus };
