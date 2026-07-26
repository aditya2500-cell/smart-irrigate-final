const path = require('path');
let Database;

try {
  Database = require('better-sqlite3');
} catch (e) {
  // Fallback to Node.js native built-in SQLite driver (Node.js v22.5+)
  const { DatabaseSync } = require('node:sqlite');
  Database = class NativeDatabaseAdapter {
    constructor(dbPath) {
      this.db = new DatabaseSync(dbPath);
    }
    pragma(str) {
      this.db.exec(`PRAGMA ${str};`);
    }
    exec(str) {
      this.db.exec(str);
    }
    prepare(sql) {
      const stmt = this.db.prepare(sql);
      return {
        run: (...args) => {
          const res = stmt.run(...args);
          return {
            lastInsertRowid: Number(res.lastInsertRowid),
            changes: res.changes
          };
        },
        get: (...args) => {
          const res = stmt.get(...args);
          if (!res) return undefined;
          // Clone to plain object without null prototype
          return { ...res };
        },
        all: (...args) => {
          const res = stmt.all(...args);
          return res ? res.map(row => ({ ...row })) : [];
        }
      };
    }
  };
}

const fs = require('fs');

let dbPath;
if (process.env.VERCEL) {
  dbPath = '/tmp/database.sqlite';
  const defaultDbPath = path.join(__dirname, '..', 'database.sqlite');
  if (!fs.existsSync(dbPath) && fs.existsSync(defaultDbPath)) {
    try {
      fs.copyFileSync(defaultDbPath, dbPath);
    } catch (e) {
      console.error('Error copying seeded SQLite DB to /tmp:', e);
    }
  }
} else {
  dbPath = path.join(__dirname, '..', 'database.sqlite');
}

const db = new Database(dbPath);

// Enable Foreign Keys
try {
  db.pragma('foreign_keys = ON');
} catch (e) {
  db.exec('PRAGMA foreign_keys = ON;');
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'farmer',
      phone TEXT,
      reset_token TEXT,
      reset_expires DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS farms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      area REAL NOT NULL,
      area_unit TEXT NOT NULL,
      soil_type TEXT NOT NULL,
      location_name TEXT NOT NULL,
      lat REAL,
      lon REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS crops (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farm_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      planting_date TEXT NOT NULL,
      growth_stage TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farm_id INTEGER NOT NULL,
      crop_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      water_amount_mm REAL NOT NULL,
      water_amount_liters REAL NOT NULL,
      reason TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE,
      FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS water_usage (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farm_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      liters_used REAL NOT NULL,
      liters_saved REAL DEFAULT 0,
      source TEXT DEFAULT 'manual',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      farm_id INTEGER,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE
    );
  `);
}

initSchema();

module.exports = db;
