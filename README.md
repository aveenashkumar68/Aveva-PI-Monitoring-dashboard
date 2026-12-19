# Industrial Equipment Monitoring & Predictive Maintenance System

A full-stack Industrial IoT application built with **Node.js (Express + Mongoose)**, **MongoDB**, and **React (Tailwind CSS + Recharts)** for real-time equipment monitoring, threshold-based health evaluation, automated alerting, historical telemetry analytics, and future AVEVA PI System integration.

## Project Structure

- `backend/` — Simple Node.js + Express REST API organized into:
  - `config/` (`db.js` for MongoDB connection)
  - `models/` (`Machine.js`, `SensorReading.js`, `Alert.js`)
  - `middleware/` (`auth.js` using constant-time verification against `.env` credentials)
  - `controllers/` (`authController.js`, `machineController.js`, `sensorReadingController.js`, `alertController.js`, `dashboardController.js`)
  - `routes/` (`authRoutes.js`, `machineRoutes.js`, `sensorReadingRoutes.js`, `alertRoutes.js`, `dashboardRoutes.js`)
  - `server.js` (Express server, machine seeding, and offline monitor)
  - `.env` (stores `PORT`, `MONGO_URI`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`)
- `simulator/` — Simple Node.js sensor simulator (`simulator.js`) generating readings for 5 industrial machines (`M001`–`M005`).
- `frontend/` — React + Vite + Tailwind CSS + Recharts monitoring dashboard with login authentication.
- `docs/` — Architecture, API, and MongoDB schema documentation.

## Prerequisites

- [Node.js 20+](https://nodejs.org/)
- [MongoDB Server](https://www.mongodb.com/) running on `localhost:27017`

## Authentication Configuration

Credentials are stored in `backend/.env` and `simulator/.env` (never committed to Git via `.gitignore`):

```env
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

Use these credentials to sign in on the React dashboard login screen.

## Running the Application

### 1. Start the Backend API

```powershell
cd backend
npm install
npm start
```

- API runs at `http://localhost:5050`
- Automatically seeds 5 industrial machines (`M001`–`M005`) into MongoDB on first run.

### 2. Start the Node.js Sensor Simulator

```powershell
cd simulator
npm install
npm start
```

Run a single batch with `node simulator.js --once`.

### 3. Start the React Dashboard

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser and sign in with the credentials from `.env`.
