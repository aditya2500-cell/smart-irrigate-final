const Crop = require('../models/Crop');
const Farm = require('../models/Farm');

exports.getSupportedCrops = async (req, res, next) => {
  try {
    const supported = Crop.getSupportedCrops();
    res.json({
      success: true,
      crops: supported
    });
  } catch (err) {
    next(err);
  }
};

exports.createCrop = async (req, res, next) => {
  try {
    const { farm_id, name, planting_date, growth_stage, status } = req.body;

    if (!farm_id || !name || !planting_date || !growth_stage) {
      return res.status(400).json({
        success: false,
        message: 'Farm ID, crop name, planting date, and growth stage are required.'
      });
    }

    const farm = Farm.findById(farm_id, req.user.id);
    if (!farm) {
      return res.status(404).json({ success: false, message: 'Farm not found or access denied.' });
    }

    const crop = Crop.create({
      farm_id: parseInt(farm_id),
      user_id: req.user.id,
      name,
      planting_date,
      growth_stage,
      status: status || 'active'
    });

    res.status(201).json({
      success: true,
      message: 'Crop added successfully.',
      crop
    });
  } catch (err) {
    next(err);
  }
};

exports.getCrops = async (req, res, next) => {
  try {
    const crops = Crop.findAllByUser(req.user.id);
    res.json({
      success: true,
      crops
    });
  } catch (err) {
    next(err);
  }
};

exports.getCropById = async (req, res, next) => {
  try {
    const crop = Crop.findById(req.params.id, req.user.id);
    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found.' });
    }
    res.json({
      success: true,
      crop
    });
  } catch (err) {
    next(err);
  }
};

exports.updateCrop = async (req, res, next) => {
  try {
    const { name, planting_date, growth_stage, status } = req.body;
    const cropId = req.params.id;

    const existing = Crop.findById(cropId, req.user.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Crop not found.' });
    }

    const updated = Crop.update(cropId, req.user.id, {
      name: name || existing.name,
      planting_date: planting_date || existing.planting_date,
      growth_stage: growth_stage || existing.growth_stage,
      status: status || existing.status
    });

    res.json({
      success: true,
      message: 'Crop updated successfully.',
      crop: updated
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteCrop = async (req, res, next) => {
  try {
    const cropId = req.params.id;
    const existing = Crop.findById(cropId, req.user.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Crop not found.' });
    }

    Crop.delete(cropId, req.user.id);

    res.json({
      success: true,
      message: 'Crop deleted successfully.'
    });
  } catch (err) {
    next(err);
  }
};
