const WaterUsage = require('../models/WaterUsage');
const Farm = require('../models/Farm');

exports.logUsage = async (req, res, next) => {
  try {
    const { farm_id, date, liters_used, liters_saved, source } = req.body;

    if (!farm_id || !liters_used) {
      return res.status(400).json({ success: false, message: 'Farm ID and liters used are required.' });
    }

    const farm = Farm.findById(farm_id, req.user.id);
    if (!farm) {
      return res.status(404).json({ success: false, message: 'Farm not found or access denied.' });
    }

    const entryDate = date || new Date().toISOString().split('T')[0];

    const record = WaterUsage.create({
      farm_id: parseInt(farm_id),
      user_id: req.user.id,
      date: entryDate,
      liters_used: parseFloat(liters_used),
      liters_saved: liters_saved ? parseFloat(liters_saved) : 0,
      source: source || 'manual'
    });

    res.status(201).json({
      success: true,
      message: 'Water usage logged successfully.',
      record
    });
  } catch (err) {
    next(err);
  }
};

exports.getSummary = async (req, res, next) => {
  try {
    const farm_id = req.query.farm_id ? parseInt(req.query.farm_id) : null;
    const summary = WaterUsage.getSummary(req.user.id, farm_id);
    res.json({
      success: true,
      summary
    });
  } catch (err) {
    next(err);
  }
};
