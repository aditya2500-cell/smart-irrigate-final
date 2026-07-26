const express = require('express');
const router = express.Router();
const waterUsageController = require('../controllers/waterUsageController');
const authenticateToken = require('../middleware/auth');

router.use(authenticateToken);

router.post('/log', waterUsageController.logUsage);
router.get('/summary', waterUsageController.getSummary);

module.exports = router;
