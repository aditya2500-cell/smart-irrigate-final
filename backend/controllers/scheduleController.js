const Schedule = require('../models/Schedule');
const Farm = require('../models/Farm');
const Crop = require('../models/Crop');
const WaterUsage = require('../models/WaterUsage');
const Notification = require('../models/Notification');
const { getWeather } = require('../utils/weatherService');
const { calculateIrrigation } = require('../utils/irrigationEngine');

exports.generateSchedule = async (req, res, next) => {
  try {
    const { farm_id } = req.body;

    if (!farm_id) {
      return res.status(400).json({ success: false, message: 'Farm ID is required.' });
    }

    const farm = Farm.findById(farm_id, req.user.id);
    if (!farm) {
      return res.status(404).json({ success: false, message: 'Farm not found or access denied.' });
    }

    const crops = Crop.findAllByFarm(farm_id, req.user.id);
    if (!crops || crops.length === 0) {
      return res.status(400).json({ success: false, message: 'No active crops found on this farm to schedule.' });
    }

    const weather = await getWeather(farm.location_name, farm.lat, farm.lon);
    const todayStr = new Date().toISOString().split('T')[0];
    const generated = [];

    // Trigger high temp / heavy rain notifications if threshold met
    if (weather.temp >= 35) {
      Notification.create({
        user_id: req.user.id,
        farm_id: farm.id,
        type: 'high_temperature',
        title: `High Temperature Alert (${weather.temp}°C)`,
        message: `High heat recorded at ${farm.name}. Evapotranspiration rates increased.`
      });
    }

    if (weather.rain_probability >= 60 && weather.rainfall_mm >= 10) {
      Notification.create({
        user_id: req.user.id,
        farm_id: farm.id,
        type: 'heavy_rain',
        title: `Heavy Rain Warning (${weather.rainfall_mm}mm)`,
        message: `High rain chance (${weather.rain_probability}%) forecasted for ${farm.name}.`
      });
    }

    for (const crop of crops) {
      const calc = calculateIrrigation({
        cropName: crop.name,
        growthStage: crop.growth_stage,
        soilType: farm.soil_type,
        area: farm.area,
        areaUnit: farm.area_unit,
        weather
      });

      const timeSlot = calc.water_amount_mm > 0 ? '06:00 AM' : '05:30 PM';

      const sched = Schedule.create({
        farm_id: farm.id,
        crop_id: crop.id,
        user_id: req.user.id,
        date: todayStr,
        time: timeSlot,
        water_amount_mm: calc.water_amount_mm,
        water_amount_liters: calc.water_amount_liters,
        reason: calc.recommendation,
        status: 'pending'
      });

      generated.push(sched);

      if (calc.water_amount_mm > 0) {
        Notification.create({
          user_id: req.user.id,
          farm_id: farm.id,
          type: 'irrigation_due',
          title: `Irrigation Due: ${crop.name}`,
          message: `${calc.water_amount_mm} mm (${calc.water_amount_liters.toLocaleString()} Liters) scheduled for today at ${timeSlot}.`
        });
      } else {
        Notification.create({
          user_id: req.user.id,
          farm_id: farm.id,
          type: 'water_saving',
          title: `Irrigation Paused: ${crop.name}`,
          message: calc.recommendation
        });
      }
    }

    res.json({
      success: true,
      message: `Generated ${generated.length} schedules for today.`,
      schedules: generated
    });
  } catch (err) {
    next(err);
  }
};

exports.getSchedules = async (req, res, next) => {
  try {
    const schedules = Schedule.findAllByUser(req.user.id);
    res.json({
      success: true,
      schedules
    });
  } catch (err) {
    next(err);
  }
};

exports.getTodaySchedules = async (req, res, next) => {
  try {
    const farm_id = req.query.farm_id ? parseInt(req.query.farm_id) : null;
    const schedules = Schedule.findTodayByUser(req.user.id, farm_id);
    res.json({
      success: true,
      schedules
    });
  } catch (err) {
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const scheduleId = req.params.id;
    const { status } = req.body;

    if (!['pending', 'completed', 'skipped'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status. Must be pending, completed, or skipped.' });
    }

    const existing = Schedule.findById(scheduleId, req.user.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Schedule not found or access denied.' });
    }

    const updated = Schedule.updateStatus(scheduleId, req.user.id, status);

    // If marked completed, automatically log a water_usage record
    if (status === 'completed' && existing.status !== 'completed') {
      WaterUsage.create({
        farm_id: existing.farm_id,
        user_id: req.user.id,
        date: existing.date,
        liters_used: existing.water_amount_liters,
        liters_saved: existing.water_amount_mm === 0 ? 1500 : 0,
        source: 'scheduled'
      });
    }

    res.json({
      success: true,
      message: `Schedule marked as ${status}.`,
      schedule: updated
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteSchedule = async (req, res, next) => {
  try {
    const scheduleId = req.params.id;
    const existing = Schedule.findById(scheduleId, req.user.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Schedule not found or access denied.' });
    }

    Schedule.delete(scheduleId, req.user.id);

    res.json({
      success: true,
      message: 'Schedule deleted successfully.'
    });
  } catch (err) {
    next(err);
  }
};
