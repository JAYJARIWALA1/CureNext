const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { getContacts, addContact, updateContact, deleteContact } = require('../controllers/emergencyContactController');

const router = express.Router();
router.use(protect);
router.get('/', getContacts);
router.post('/', addContact);
router.patch('/:id', updateContact);
router.delete('/:id', deleteContact);

module.exports = router;
