const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');
const authenticateToken = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', scheduleController.getSchedules);
router.get('/today', scheduleController.getTodaySchedules);
router.put('/:id/status', scheduleController.updateStatus);
router.delete('/:id', scheduleController.deleteSchedule);

module.exports = router;
