const db = require('../config/db');

const Schedule = {
  create: ({ farm_id, crop_id, user_id, date, time, water_amount_mm, water_amount_liters, reason, status = 'pending' }) => {
    const stmt = db.prepare(`
      INSERT INTO schedules (farm_id, crop_id, user_id, date, time, water_amount_mm, water_amount_liters, reason, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(farm_id, crop_id, user_id, date, time, water_amount_mm, water_amount_liters, reason, status);
    return Schedule.findById(info.lastInsertRowid, user_id);
  },

  findAllByUser: (user_id) => {
    const stmt = db.prepare(`
      SELECT s.*, f.name as farm_name, c.name as crop_name
      FROM schedules s
      JOIN farms f ON s.farm_id = f.id
      JOIN crops c ON s.crop_id = c.id
      WHERE s.user_id = ?
      ORDER BY s.date DESC, s.time ASC
    `);
    return stmt.all(user_id);
  },

  findTodayByUser: (user_id, farm_id = null) => {
    const todayStr = new Date().toISOString().split('T')[0];
    if (farm_id) {
      const stmt = db.prepare(`
        SELECT s.*, f.name as farm_name, c.name as crop_name
        FROM schedules s
        JOIN farms f ON s.farm_id = f.id
        JOIN crops c ON s.crop_id = c.id
        WHERE s.user_id = ? AND s.farm_id = ? AND s.date = ?
        ORDER BY s.time ASC
      `);
      return stmt.all(user_id, farm_id, todayStr);
    } else {
      const stmt = db.prepare(`
        SELECT s.*, f.name as farm_name, c.name as crop_name
        FROM schedules s
        JOIN farms f ON s.farm_id = f.id
        JOIN crops c ON s.crop_id = c.id
        WHERE s.user_id = ? AND s.date = ?
        ORDER BY s.time ASC
      `);
      return stmt.all(user_id, todayStr);
    }
  },

  findById: (id, user_id) => {
    const stmt = db.prepare(`
      SELECT s.*, f.name as farm_name, c.name as crop_name
      FROM schedules s
      JOIN farms f ON s.farm_id = f.id
      JOIN crops c ON s.crop_id = c.id
      WHERE s.id = ? AND s.user_id = ?
    `);
    return stmt.get(id, user_id);
  },

  updateStatus: (id, user_id, status) => {
    const stmt = db.prepare('UPDATE schedules SET status = ? WHERE id = ? AND user_id = ?');
    stmt.run(status, id, user_id);
    return Schedule.findById(id, user_id);
  },

  delete: (id, user_id) => {
    const stmt = db.prepare('DELETE FROM schedules WHERE id = ? AND user_id = ?');
    return stmt.run(id, user_id);
  }
};

module.exports = Schedule;
