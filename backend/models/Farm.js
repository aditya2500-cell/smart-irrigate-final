const db = require('../config/db');

const Farm = {
  create: ({ user_id, name, area, area_unit, soil_type, location_name, lat = null, lon = null }) => {
    const stmt = db.prepare(`
      INSERT INTO farms (user_id, name, area, area_unit, soil_type, location_name, lat, lon)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(user_id, name, area, area_unit, soil_type, location_name, lat, lon);
    return Farm.findById(info.lastInsertRowid, user_id);
  },

  findAllByUser: (user_id) => {
    const stmt = db.prepare('SELECT * FROM farms WHERE user_id = ? ORDER BY id DESC');
    return stmt.all(user_id);
  },

  findById: (id, user_id) => {
    const stmt = db.prepare('SELECT * FROM farms WHERE id = ? AND user_id = ?');
    return stmt.get(id, user_id);
  },

  update: (id, user_id, { name, area, area_unit, soil_type, location_name, lat, lon }) => {
    const stmt = db.prepare(`
      UPDATE farms
      SET name = ?, area = ?, area_unit = ?, soil_type = ?, location_name = ?, lat = ?, lon = ?
      WHERE id = ? AND user_id = ?
    `);
    stmt.run(name, area, area_unit, soil_type, location_name, lat, lon, id, user_id);
    return Farm.findById(id, user_id);
  },

  delete: (id, user_id) => {
    const stmt = db.prepare('DELETE FROM farms WHERE id = ? AND user_id = ?');
    return stmt.run(id, user_id);
  }
};

module.exports = Farm;
