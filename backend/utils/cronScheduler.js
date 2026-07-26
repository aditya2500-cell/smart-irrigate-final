const cron = require('node-cron');
const db = require('../config/db');
const { getWeather } = require('./weatherService');
const { calculateIrrigation } = require('./irrigationEngine');
const Schedule = require('../models/Schedule');
const Notification = require('../models/Notification');

async function autoGenerateSchedulesForAllFarms() {
  try {
    const farms = db.prepare('SELECT * FROM farms').all();
    const todayStr = new Date().toISOString().split('T')[0];

    for (const farm of farms) {
      const crops = db.prepare("SELECT * FROM crops WHERE farm_id = ? AND status = 'active'").all(farm.id);
      if (!crops || crops.length === 0) continue;

      const weather = await getWeather(farm.location_name, farm.lat, farm.lon);

      // Temperature notification check
      if (weather.temp >= 35) {
        Notification.create({
          user_id: farm.user_id,
          farm_id: farm.id,
          type: 'high_temperature',
          title: `High Temperature Alert for ${farm.name}`,
          message: `Temperature reached ${weather.temp}°C. Monitor crops closely for heat stress.`
        });
      }

      // Rain notification check
      if (weather.rain_probability >= 60 && weather.rainfall_mm >= 10) {
        Notification.create({
          user_id: farm.user_id,
          farm_id: farm.id,
          type: 'heavy_rain',
          title: `Heavy Rain Expected for ${farm.name}`,
          message: `Rain probability is ${weather.rain_probability}% (${weather.rainfall_mm}mm). Irrigation scheduled as paused/saved.`
        });
      }

      for (const crop of crops) {
        // Check if schedule for today already exists for this crop
        const existing = db.prepare(`
          SELECT * FROM schedules WHERE farm_id = ? AND crop_id = ? AND date = ?
        `).get(farm.id, crop.id, todayStr);

        if (existing) continue; // Already scheduled today

        const calc = calculateIrrigation({
          cropName: crop.name,
          growthStage: crop.growth_stage,
          soilType: farm.soil_type,
          area: farm.area,
          areaUnit: farm.area_unit,
          weather
        });

        const timeSlot = calc.water_amount_mm > 0 ? '06:00 AM' : '05:30 PM';

        Schedule.create({
          farm_id: farm.id,
          crop_id: crop.id,
          user_id: farm.user_id,
          date: todayStr,
          time: timeSlot,
          water_amount_mm: calc.water_amount_mm,
          water_amount_liters: calc.water_amount_liters,
          reason: calc.recommendation,
          status: 'pending'
        });

        if (calc.water_amount_mm > 0) {
          Notification.create({
            user_id: farm.user_id,
            farm_id: farm.id,
            type: 'irrigation_due',
            title: `Irrigation Due: ${crop.name} at ${farm.name}`,
            message: `Recommended: ${calc.water_amount_mm} mm (${calc.water_amount_liters.toLocaleString()} Liters) today.`
          });
        } else {
          Notification.create({
            user_id: farm.user_id,
            farm_id: farm.id,
            type: 'water_saving',
            title: `Water Saved Today: ${crop.name}`,
            message: calc.recommendation
          });
        }
      }
    }
  } catch (err) {
    console.error('Cron job schedule auto-generation error:', err.message);
  }
}

function initCronScheduler() {
  // Run every day at 5:00 AM ('0 5 * * *')
  cron.schedule('0 5 * * *', () => {
    console.log('Running daily irrigation schedule auto-generation task...');
    autoGenerateSchedulesForAllFarms();
  });
}

module.exports = {
  initCronScheduler,
  autoGenerateSchedulesForAllFarms
};
