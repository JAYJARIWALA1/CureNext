const express = require('express');
const router = express.Router();
const {
  bookAppointment,
  getMyAppointments,
  cancelMyAppointment,
  rescheduleAppointment,
  getAllAppointments,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/', protect, bookAppointment);
router.get('/mine', protect, getMyAppointments);
router.patch('/:id/cancel', protect, cancelMyAppointment);
router.patch('/:id/reschedule', protect, rescheduleAppointment);
router.get('/', protect, adminOnly, getAllAppointments);
router.patch('/:id/status', protect, adminOnly, updateAppointmentStatus);

module.exports = router;
