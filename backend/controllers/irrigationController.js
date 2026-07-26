const Crop = require('../models/Crop');
const { getWeather } = require('../utils/weatherService');
const { calculateIrrigation } = require('../utils/irrigationEngine');

exports.getRecommendation = async (req, res, next) => {
  try {
    const cropId = req.params.cropId;
    const crop = Crop.findById(cropId, req.user.id);

    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found or access denied.' });
    }

    const weather = await getWeather(crop.location_name, crop.lat, crop.lon);

    const calculation = calculateIrrigation({
      cropName: crop.name,
      growthStage: crop.growth_stage,
      soilType: crop.soil_type,
      area: crop.area,
      areaUnit: crop.area_unit,
      weather
    });

    res.json({
      success: true,
      crop_id: crop.id,
      farm_id: crop.farm_id,
      farm_name: crop.farm_name,
      location_name: crop.location_name,
      ...calculation
    });
  } catch (err) {
    next(err);
  }
};
