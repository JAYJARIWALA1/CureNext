const express = require('express');
const router = express.Router();
const { createCall, getActiveCalls, updateCallStatus } = require('../controllers/emergencyCallController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/', protect, createCall);
router.get('/', protect, adminOnly, getActiveCalls);
router.patch('/:id/status', protect, adminOnly, updateCallStatus);

module.exports = router;
