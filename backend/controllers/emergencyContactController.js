const User = require('../models/User');

const PHONE_PATTERN = /^\+?[0-9][0-9\s().-]{6,23}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const patientOnly = (req, res) => {
  if (req.user?.role !== 'patient') {
    res.status(403).json({ message: 'Emergency contacts are available to patient accounts only.' });
    return false;
  }
  return true;
};

const cleanContact = (body = {}) => ({
  name: String(body.name || '').trim(),
  relationship: String(body.relationship || '').trim(),
  phone: String(body.phone || '').trim(),
  email: String(body.email || '').trim().toLowerCase(),
});

const validateContact = (contact) => {
  if (!contact.name || !contact.relationship || !contact.phone) return 'Name, relationship and phone number are required.';
  if (!PHONE_PATTERN.test(contact.phone)) return 'Please enter a valid phone number.';
  const digits = contact.phone.replace(/\D/g, '');
  if (/^([0-9])\1+$/.test(digits)) return 'Please enter a real phone number.';
  if (contact.email && !EMAIL_PATTERN.test(contact.email)) return 'Please enter a valid email address.';
  return '';
};

const getContacts = async (req, res) => {
  if (!patientOnly(req, res)) return;
  try {
    const user = await User.findById(req.user.id).select('emergencyContacts');
    if (!user) return res.status(404).json({ message: 'Patient account not found.' });
    const contacts = (user.emergencyContacts || []).filter((contact) => !validateContact(contact));
    res.json({ contacts });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch emergency contacts.' });
  }
};

const addContact = async (req, res) => {
  if (!patientOnly(req, res)) return;
  const contact = cleanContact(req.body);
  const validationError = validateContact(contact);
  if (validationError) return res.status(400).json({ message: validationError });
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'Patient account not found.' });
    if ((user.emergencyContacts || []).length >= 10) return res.status(400).json({ message: 'You can save up to 10 emergency contacts.' });
    user.emergencyContacts.push(contact);
    await user.save();
    res.status(201).json({ contact: user.emergencyContacts[user.emergencyContacts.length - 1] });
  } catch (err) {
    res.status(500).json({ message: 'Failed to add emergency contact.' });
  }
};

const updateContact = async (req, res) => {
  if (!patientOnly(req, res)) return;
  const contact = cleanContact(req.body);
  const validationError = validateContact(contact);
  if (validationError) return res.status(400).json({ message: validationError });
  try {
    const user = await User.findById(req.user.id);
    const existing = user?.emergencyContacts?.id(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Emergency contact not found.' });
    existing.set(contact);
    await user.save();
    res.json({ contact: existing });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update emergency contact.' });
  }
};

const deleteContact = async (req, res) => {
  if (!patientOnly(req, res)) return;
  try {
    const user = await User.findById(req.user.id);
    const existing = user?.emergencyContacts?.id(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Emergency contact not found.' });
    existing.deleteOne();
    await user.save();
    res.json({ message: 'Emergency contact deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete emergency contact.' });
  }
};

module.exports = { getContacts, addContact, updateContact, deleteContact };
