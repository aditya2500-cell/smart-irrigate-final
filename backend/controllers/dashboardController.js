const Farm = require('../models/Farm');
const Crop = require('../models/Crop');
const Schedule = require('../models/Schedule');
const WaterUsage = require('../models/WaterUsage');
const Notification = require('../models/Notification');
const { getWeather } = require('../utils/weatherService');

exports.getDashboardSummary = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const farms = Farm.findAllByUser(user_id);

    if (!farms || farms.length === 0) {
      return res.json({
        success: true,
        has_farms: false,
        farms: [],
        primary_farm: null,
        weather: null,
        today_schedules: [],
        crops: [],
        water_summary: { today_used: 0, week_used: 0, month_used: 0, total_saved: 0, daily_trend: [] },
        unread_notifications: []
      });
    }

    const requestedFarmId = req.query.farm_id ? parseInt(req.query.farm_id) : null;
    let primaryFarm = farms[0];
    if (requestedFarmId) {
      const match = farms.find(f => f.id === requestedFarmId);
      if (match) primaryFarm = match;
    }

    // Current weather for primary farm
    const weather = await getWeather(primaryFarm.location_name, primaryFarm.lat, primaryFarm.lon);

    // Crops for primary farm
    const crops = Crop.findAllByFarm(primaryFarm.id, user_id);

    // Today's schedule for primary farm
    const todaySchedules = Schedule.findTodayByUser(user_id, primaryFarm.id);

    // Water usage stats
    const waterSummary = WaterUsage.getSummary(user_id, primaryFarm.id);

    // Unread notifications
    const unreadNotifications = Notification.findUnreadByUser(user_id);

    res.json({
      success: true,
      has_farms: true,
      farms,
      primary_farm: primaryFarm,
      weather,
      crops,
      today_schedules: todaySchedules,
      water_summary: waterSummary,
      unread_notifications: unreadNotifications
    });
  } catch (err) {
    next(err);
  }
};
