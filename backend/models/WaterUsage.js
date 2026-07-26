const db = require('../config/db');

const WaterUsage = {
  create: ({ farm_id, user_id, date, liters_used, liters_saved = 0, source = 'manual' }) => {
    const stmt = db.prepare(`
      INSERT INTO water_usage (farm_id, user_id, date, liters_used, liters_saved, source)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(farm_id, user_id, date, liters_used, liters_saved, source);
    return WaterUsage.findById(info.lastInsertRowid, user_id);
  },

  findById: (id, user_id) => {
    const stmt = db.prepare('SELECT * FROM water_usage WHERE id = ? AND user_id = ?');
    return stmt.get(id, user_id);
  },

  getSummary: (user_id, farm_id = null) => {
    const today = new Date().toISOString().split('T')[0];
    
    // 7 days ago
    const d7 = new Date();
    d7.setDate(d7.getDate() - 7);
    const date7DaysAgo = d7.toISOString().split('T')[0];

    // 30 days ago
    const d30 = new Date();
    d30.setDate(d30.getDate() - 30);
    const date30DaysAgo = d30.toISOString().split('T')[0];

    let queryBase = 'FROM water_usage WHERE user_id = ?';
    let paramsToday = [user_id, today];
    let paramsWeek = [user_id, date7DaysAgo];
    let paramsMonth = [user_id, date30DaysAgo];
    let paramsTotal = [user_id];

    if (farm_id) {
      queryBase += ' AND farm_id = ?';
      paramsToday.push(farm_id);
      paramsWeek.push(farm_id);
      paramsMonth.push(farm_id);
      paramsTotal.push(farm_id);
    }

    const todayUsed = db.prepare(`SELECT COALESCE(SUM(liters_used), 0) as val ${queryBase} AND date = ?`).get(...paramsToday).val;
    const weekUsed = db.prepare(`SELECT COALESCE(SUM(liters_used), 0) as val ${queryBase} AND date >= ?`).get(...paramsWeek).val;
    const monthUsed = db.prepare(`SELECT COALESCE(SUM(liters_used), 0) as val ${queryBase} AND date >= ?`).get(...paramsMonth).val;
    const totalSaved = db.prepare(`SELECT COALESCE(SUM(liters_saved), 0) as val ${queryBase}`).get(...paramsTotal).val;

    // Daily trend for the past 14 days
    const d14 = new Date();
    d14.setDate(d14.getDate() - 14);
    const date14DaysAgo = d14.toISOString().split('T')[0];

    let trendQuery = `
      SELECT date, COALESCE(SUM(liters_used), 0) as liters_used, COALESCE(SUM(liters_saved), 0) as liters_saved
      FROM water_usage
      WHERE user_id = ? AND date >= ?
    `;
    const trendParams = [user_id, date14DaysAgo];
    if (farm_id) {
      trendQuery += ' AND farm_id = ?';
      trendParams.push(farm_id);
    }
    trendQuery += ' GROUP BY date ORDER BY date ASC';

    const rawTrend = db.prepare(trendQuery).all(...trendParams);

    return {
      today_used: todayUsed,
      week_used: weekUsed,
      month_used: monthUsed,
      total_saved: totalSaved,
      daily_trend: rawTrend
    };
  }
};

module.exports = WaterUsage;
