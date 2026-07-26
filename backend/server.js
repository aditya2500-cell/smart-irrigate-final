require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Ensure DB schema initialized on boot
require('./config/db');

const { initCronScheduler } = require('./utils/cronScheduler');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const farmRoutes = require('./routes/farmRoutes');
const cropRoutes = require('./routes/cropRoutes');
const irrigationRoutes = require('./routes/irrigationRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const waterUsageRoutes = require('./routes/waterUsageRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS setup
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/farms', farmRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api/irrigation', irrigationRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/water-usage', waterUsageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'Smart Irrigation Scheduling System API',
    timestamp: new Date().toISOString()
  });
});

// Centralized error handler
app.use(errorHandler);

if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`===================================================`);
    console.log(` Smart Irrigation Backend Server Running on Port ${PORT}`);
    console.log(` Database: SQLite (database.sqlite initialized)`);
    console.log(` API Base: http://localhost:${PORT}/api`);
    console.log(`===================================================`);

    // Initialize automated cron scheduler
    initCronScheduler();
  });
}

module.exports = app;
