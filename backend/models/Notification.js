const db = require('../config/db');

const Notification = {
  create: ({ user_id, farm_id = null, type, title, message, read = 0 }) => {
    const stmt = db.prepare(`
      INSERT INTO notifications (user_id, farm_id, type, title, message, read)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(user_id, farm_id, type, title, message, read);
    return Notification.findById(info.lastInsertRowid, user_id);
  },

  findAllByUser: (user_id) => {
    const stmt = db.prepare(`
      SELECT n.*, f.name as farm_name
      FROM notifications n
      LEFT JOIN farms f ON n.farm_id = f.id
      WHERE n.user_id = ?
      ORDER BY n.created_at DESC
    `);
    return stmt.all(user_id);
  },

  findUnreadByUser: (user_id) => {
    const stmt = db.prepare(`
      SELECT n.*, f.name as farm_name
      FROM notifications n
      LEFT JOIN farms f ON n.farm_id = f.id
      WHERE n.user_id = ? AND n.read = 0
      ORDER BY n.created_at DESC
    `);
    return stmt.all(user_id);
  },

  findById: (id, user_id) => {
    const stmt = db.prepare('SELECT * FROM notifications WHERE id = ? AND user_id = ?');
    return stmt.get(id, user_id);
  },

  markAsRead: (id, user_id) => {
    const stmt = db.prepare('UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?');
    stmt.run(id, user_id);
    return Notification.findById(id, user_id);
  },

  markAllAsRead: (user_id) => {
    const stmt = db.prepare('UPDATE notifications SET read = 1 WHERE user_id = ?');
    return stmt.run(user_id);
  },

  delete: (id, user_id) => {
    const stmt = db.prepare('DELETE FROM notifications WHERE id = ? AND user_id = ?');
    return stmt.run(id, user_id);
  }
};

module.exports = Notification;
