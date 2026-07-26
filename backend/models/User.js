const db = require('../config/db');

const User = {
  create: ({ name, email, password_hash, role = 'farmer', phone = '' }) => {
    const stmt = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, phone)
      VALUES (?, ?, ?, ?, ?)
    `);
    const info = stmt.run(name, email, password_hash, role, phone);
    return User.findById(info.lastInsertRowid);
  },

  findByEmail: (email) => {
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    return stmt.get(email);
  },

  findById: (id) => {
    const stmt = db.prepare('SELECT id, name, email, role, phone, created_at FROM users WHERE id = ?');
    return stmt.get(id);
  },

  setResetToken: (email, token, expires) => {
    const stmt = db.prepare('UPDATE users SET reset_token = ?, reset_expires = ? WHERE email = ?');
    return stmt.run(token, expires, email);
  },

  findByResetToken: (token) => {
    const stmt = db.prepare('SELECT * FROM users WHERE reset_token = ? AND reset_expires > datetime("now")');
    return stmt.get(token);
  },

  updatePassword: (id, password_hash) => {
    const stmt = db.prepare('UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?');
    return stmt.run(password_hash, id);
  },

  updateProfile: (id, { name, phone }) => {
    const stmt = db.prepare('UPDATE users SET name = ?, phone = ? WHERE id = ?');
    stmt.run(name, phone, id);
    return User.findById(id);
  }
};

module.exports = User;
