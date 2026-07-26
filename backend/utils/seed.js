const bcrypt = require('bcryptjs');
const db = require('../config/db');
const User = require('../models/User');
const Farm = require('../models/Farm');
const Crop = require('../models/Crop');
const Schedule = require('../models/Schedule');
const WaterUsage = require('../models/WaterUsage');
const Notification = require('../models/Notification');
const { calculateIrrigation } = require('./irrigationEngine');
const { getWeather } = require('./weatherService');

async function seed() {
  console.log('Seeding Smart Irrigation database...');

  // Check if demo user already exists
  let demoUser = User.findByEmail('demo@farmer.com');
  if (!demoUser) {
    const password_hash = await bcrypt.hash('password123', 10);
    demoUser = User.create({
      name: 'Farmer John',
      email: 'demo@farmer.com',
      password_hash,
      role: 'farmer',
      phone: '+1-555-019-2831'
    });
    console.log('Created Demo User: demo@farmer.com / password123');
  } else {
    console.log('Demo User already exists.');
  }

  // Create Demo Farm if none exists
  let farms = Farm.findAllByUser(demoUser.id);
  let greenFarm = farms.find(f => f.name === 'Green Farm');
  if (!greenFarm) {
    greenFarm = Farm.create({
      user_id: demoUser.id,
      name: 'Green Farm',
      area: 3,
      area_unit: 'acre',
      soil_type: 'Loamy',
      location_name: 'Fresno, CA',
      lat: 36.7469,
      lon: -119.7726
    });
    console.log('Created Demo Farm: Green Farm');
  }

  // Create Demo Crop if none exists
  let crops = Crop.findAllByFarm(greenFarm.id, demoUser.id);
  let riceCrop = crops.find(c => c.name === 'Rice');
  if (!riceCrop) {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    const plantingDateStr = d.toISOString().split('T')[0];

    riceCrop = Crop.create({
      farm_id: greenFarm.id,
      user_id: demoUser.id,
      name: 'Rice',
      planting_date: plantingDateStr,
      growth_stage: 'mid',
      status: 'active'
    });
    console.log('Created Demo Crop: Rice');
  }

  // Also add Wheat crop for demonstration variety
  let wheatCrop = crops.find(c => c.name === 'Wheat');
  if (!wheatCrop) {
    const d2 = new Date();
    d2.setDate(d2.getDate() - 45);
    const plantingDateStr2 = d2.toISOString().split('T')[0];

    wheatCrop = Crop.create({
      farm_id: greenFarm.id,
      user_id: demoUser.id,
      name: 'Wheat',
      planting_date: plantingDateStr2,
      growth_stage: 'development',
      status: 'active'
    });
    console.log('Created Demo Crop: Wheat');
  }

  // Calculate & insert schedules for today
  const todayStr = new Date().toISOString().split('T')[0];
  const weather = await getWeather(greenFarm.location_name, greenFarm.lat, greenFarm.lon);

  const activeCrops = [riceCrop, wheatCrop];
  for (const crop of activeCrops) {
    const existing = db.prepare('SELECT * FROM schedules WHERE farm_id = ? AND crop_id = ? AND date = ?')
      .get(greenFarm.id, crop.id, todayStr);

    if (!existing) {
      const calc = calculateIrrigation({
        cropName: crop.name,
        growthStage: crop.growth_stage,
        soilType: greenFarm.soil_type,
        area: greenFarm.area,
        areaUnit: greenFarm.area_unit,
        weather
      });

      Schedule.create({
        farm_id: greenFarm.id,
        crop_id: crop.id,
        user_id: demoUser.id,
        date: todayStr,
        time: '06:30 AM',
        water_amount_mm: calc.water_amount_mm,
        water_amount_liters: calc.water_amount_liters,
        reason: calc.recommendation,
        status: 'pending'
      });
    }
  }

  // Insert historical water usage data for charts (past 7 days)
  const existingUsage = db.prepare('SELECT COUNT(*) as count FROM water_usage WHERE user_id = ?').get(demoUser.id).count;
  if (existingUsage === 0) {
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const used = 12000 + Math.floor(Math.sin(i) * 3000) + Math.floor(Math.random() * 1000);
      const saved = 2500 + Math.floor(Math.random() * 1500);

      WaterUsage.create({
        farm_id: greenFarm.id,
        user_id: demoUser.id,
        date: dateStr,
        liters_used: used,
        liters_saved: saved,
        source: 'scheduled'
      });
    }
    console.log('Seeded historical water usage data for analytics.');
  }

  // Insert sample notifications
  const existingNotifs = db.prepare('SELECT COUNT(*) as count FROM notifications WHERE user_id = ?').get(demoUser.id).count;
  if (existingNotifs === 0) {
    Notification.create({
      user_id: demoUser.id,
      farm_id: greenFarm.id,
      type: 'irrigation_due',
      title: 'Daily Schedule Ready',
      message: 'Irrigation schedules generated for Green Farm based on today\'s weather forecast.',
      read: 0
    });
    Notification.create({
      user_id: demoUser.id,
      farm_id: greenFarm.id,
      type: 'water_saving',
      title: 'Water Optimization Active',
      message: 'Soil moisture adjustment factor applied (Loamy soil, 1.0x).',
      read: 0
    });
    console.log('Seeded initial notifications.');
  }

  console.log('Database seeding complete successfully!');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seeding error:', err);
  process.exit(1);
});
