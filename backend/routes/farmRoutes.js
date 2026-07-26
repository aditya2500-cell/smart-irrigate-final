const express = require('express');
const router = express.Router();
const farmController = require('../controllers/farmController');
const authenticateToken = require('../middleware/auth');

router.use(authenticateToken);

router.post('/', farmController.createFarm);
router.get('/', farmController.getFarms);
router.get('/:id', farmController.getFarmById);
router.put('/:id', farmController.updateFarm);
router.delete('/:id', farmController.deleteFarm);

module.exports = router;
