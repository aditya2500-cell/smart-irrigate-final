const express = require('express');
const router = express.Router();
const irrigationController = require('../controllers/irrigationController');
const scheduleController = require('../controllers/scheduleController');
const authenticateToken = require('../middleware/auth');

router.use(authenticateToken);

router.get('/recommend/:cropId', irrigationController.getRecommendation);
router.post('/generate-schedule', scheduleController.generateSchedule);

module.exports = router;
