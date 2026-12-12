const express = require('express');
const router = express.Router();
const { createRequest, getActiveRequests, updateRequestStatus } = require('../controllers/ambulanceController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/', protect, createRequest);
router.get('/', protect, adminOnly, getActiveRequests);
router.patch('/:id/status', protect, adminOnly, updateRequestStatus);

module.exports = router;
