const Farm = require('../models/Farm');

exports.createFarm = async (req, res, next) => {
  try {
    const { name, area, area_unit, soil_type, location_name, lat, lon } = req.body;

    if (!name || !area || !area_unit || !soil_type || !location_name) {
      return res.status(400).json({
        success: false,
        message: 'Name, area, area unit, soil type, and location name are required.'
      });
    }

    const farm = Farm.create({
      user_id: req.user.id,
      name,
      area: parseFloat(area),
      area_unit,
      soil_type,
      location_name,
      lat: lat ? parseFloat(lat) : null,
      lon: lon ? parseFloat(lon) : null
    });

    res.status(201).json({
      success: true,
      message: 'Farm created successfully.',
      farm
    });
  } catch (err) {
    next(err);
  }
};

exports.getFarms = async (req, res, next) => {
  try {
    const farms = Farm.findAllByUser(req.user.id);
    res.json({
      success: true,
      farms
    });
  } catch (err) {
    next(err);
  }
};

exports.getFarmById = async (req, res, next) => {
  try {
    const farm = Farm.findById(req.params.id, req.user.id);
    if (!farm) {
      return res.status(404).json({ success: false, message: 'Farm not found.' });
    }
    res.json({
      success: true,
      farm
    });
  } catch (err) {
    next(err);
  }
};

exports.updateFarm = async (req, res, next) => {
  try {
    const { name, area, area_unit, soil_type, location_name, lat, lon } = req.body;
    const farmId = req.params.id;

    const existing = Farm.findById(farmId, req.user.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Farm not found.' });
    }

    const updated = Farm.update(farmId, req.user.id, {
      name: name || existing.name,
      area: area ? parseFloat(area) : existing.area,
      area_unit: area_unit || existing.area_unit,
      soil_type: soil_type || existing.soil_type,
      location_name: location_name || existing.location_name,
      lat: lat !== undefined ? parseFloat(lat) : existing.lat,
      lon: lon !== undefined ? parseFloat(lon) : existing.lon
    });

    res.json({
      success: true,
      message: 'Farm updated successfully.',
      farm: updated
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteFarm = async (req, res, next) => {
  try {
    const farmId = req.params.id;
    const existing = Farm.findById(farmId, req.user.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Farm not found.' });
    }

    // Cascades automatically via FOREIGN KEY ON DELETE CASCADE in SQLite
    Farm.delete(farmId, req.user.id);

    res.json({
      success: true,
      message: 'Farm and associated records deleted successfully.'
    });
  } catch (err) {
    next(err);
  }
};
