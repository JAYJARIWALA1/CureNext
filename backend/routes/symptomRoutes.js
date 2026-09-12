const express = require('express');
const router = express.Router();
const { getAllSymptoms, checkSymptoms } = require('../controllers/symptomController');

router.get('/', getAllSymptoms);
router.post('/check', checkSymptoms);

module.exports = router;
