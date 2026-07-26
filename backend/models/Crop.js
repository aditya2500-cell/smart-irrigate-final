const db = require('../config/db');

const SUPPORTED_CROPS = [
  { name: 'Wheat', defaultKc: { initial: 0.4, development: 0.7, mid: 1.15, late: 0.4 } },
  { name: 'Rice', defaultKc: { initial: 1.05, development: 1.13, mid: 1.20, late: 0.90 } },
  { name: 'Maize', defaultKc: { initial: 0.3, development: 0.7, mid: 1.20, late: 0.5 } },
  { name: 'Cotton', defaultKc: { initial: 0.35, development: 0.75, mid: 1.20, late: 0.6 } },
  { name: 'Sugarcane', defaultKc: { initial: 0.4, development: 0.8, mid: 1.25, late: 0.75 } },
  { name: 'Tomato', defaultKc: { initial: 0.6, development: 0.85, mid: 1.15, late: 0.80 } },
  { name: 'Potato', defaultKc: { initial: 0.5, development: 0.75, mid: 1.15, late: 0.75 } }
];

const Crop = {
  getSupportedCrops: () => SUPPORTED_CROPS,

  create: ({ farm_id, user_id, name, planting_date, growth_stage, status = 'active' }) => {
    const stmt = db.prepare(`
      INSERT INTO crops (farm_id, user_id, name, planting_date, growth_stage, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(farm_id, user_id, name, planting_date, growth_stage, status);
    return Crop.findById(info.lastInsertRowid, user_id);
  },

  findAllByUser: (user_id) => {
    const stmt = db.prepare(`
      SELECT c.*, f.name as farm_name, f.area, f.area_unit, f.soil_type, f.location_name
      FROM crops c
      JOIN farms f ON c.farm_id = f.id
      WHERE c.user_id = ?
      ORDER BY c.id DESC
    `);
    return stmt.all(user_id);
  },

  findAllByFarm: (farm_id, user_id) => {
    const stmt = db.prepare("SELECT * FROM crops WHERE farm_id = ? AND user_id = ? AND status = 'active'");
    return stmt.all(farm_id, user_id);
  },

  findById: (id, user_id) => {
    const stmt = db.prepare(`
      SELECT c.*, f.name as farm_name, f.area, f.area_unit, f.soil_type, f.location_name, f.lat, f.lon
      FROM crops c
      JOIN farms f ON c.farm_id = f.id
      WHERE c.id = ? AND c.user_id = ?
    `);
    return stmt.get(id, user_id);
  },

  update: (id, user_id, { name, planting_date, growth_stage, status }) => {
    const stmt = db.prepare(`
      UPDATE crops
      SET name = ?, planting_date = ?, growth_stage = ?, status = ?
      WHERE id = ? AND user_id = ?
    `);
    stmt.run(name, planting_date, growth_stage, status, id, user_id);
    return Crop.findById(id, user_id);
  },

  delete: (id, user_id) => {
    const stmt = db.prepare('DELETE FROM crops WHERE id = ? AND user_id = ?');
    return stmt.run(id, user_id);
  }
};

module.exports = Crop;
