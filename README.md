# Smart Irrigation Scheduling System 🌾💦

A full-stack, AI-driven Smart Irrigation Scheduling & Water Management Web Application built with **Node.js, Express, SQLite, React, Vite, and Recharts**.

Uses the **FAO-56 Hargreaves Reference Evapotranspiration (ETo)** engine to calculate precise daily crop water requirements based on crop growth stage, soil type, local temperature, humidity, wind speed, and effective rainfall probability.

---

## ⚡ Zero-Database Installation & Zero Configuration

> **No external database server (MySQL/MongoDB/PostgreSQL) is required to be installed or configured.**
> The application automatically creates and manages a single local file `backend/database.sqlite` on first boot.

---

## 🚀 Quick Setup & Running Instructions

### 1. Install Backend & Seed Demo Data

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Seed demo data (Creates demo user demo@farmer.com / password123, Green Farm, Rice/Wheat crops & schedules)
npm run seed

# Start backend server (runs on http://localhost:5000)
npm run dev
```

### 2. Install Frontend & Run Dev Server

```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite frontend dev server (runs on http://localhost:3000)
npm run dev
```

---

## 🔑 Demo Credentials

- **Email**: `demo@farmer.com`
- **Password**: `password123`

---

## 🛠️ Tech Stack & Features

- **Backend**: Node.js + Express.js
- **Database**: SQLite (Zero server setup, local `database.sqlite` file auto-created)
- **Authentication**: JWT (`jsonwebtoken`) + Password Hashing (`bcryptjs`)
- **Frontend**: React + Vite + React Router DOM + Recharts + Lucide Icons
- **Weather Integration**: OpenWeatherMap API integration when `OPENWEATHER_API_KEY` is present; auto-fallback to deterministic mock weather generator when offline/unconfigured.
- **Irrigation Calculation Engine**:
  - Hargreaves ETo estimation based on temperature, humidity, and wind speed.
  - FAO-56 Kc crop coefficients for 7 crops (Wheat, Rice, Maize, Cotton, Sugarcane, Tomato, Potato) across 4 growth stages (Initial, Development, Mid, Late).
  - Effective rainfall calculation with >25mm runoff discount for rain probability ≥ 60%.
  - Soil-type adjustment multipliers (Sandy +15%, Clay -15%, Loamy 1.0x, etc.).
  - PRD-matched recommendation logic (e.g., Rice / 36°C / 80% rain → *"No irrigation today. Rain expected."*).
- **Automated Scheduling**: Node-cron automated 5:00 AM daily schedule auto-generation.
- **Water Usage & Analytics**: Historical water consumption tracking, conservation savings stats, line & bar charts.
- **Notification Center**: Automated alert generation for high temperature, heavy rain warnings, irrigation due dates, and water saving milestones.
