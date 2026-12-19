import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import { authMiddleware } from './middleware/auth.js';
import Machine from './models/Machine.js';
import Alert from './models/Alert.js';

import authRoutes from './routes/authRoutes.js';
import machineRoutes from './routes/machineRoutes.js';
import sensorReadingRoutes from './routes/sensorReadingRoutes.js';
import alertRoutes from './routes/alertRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { recordReading } from './controllers/sensorReadingController.js';

const rawOrigins = process.env.CORS_ORIGIN || process.env.FRONTEND_URL || '';
const allowedOrigins = [
  ...rawOrigins.split(',').map((o) => o.trim().replace(/\/+$/, '')).filter(Boolean),
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

const app = express();
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/machines', authMiddleware, machineRoutes);
app.use('/api/sensor-readings', authMiddleware, sensorReadingRoutes);
app.use('/api/alerts', authMiddleware, alertRoutes);
app.use('/api', authMiddleware, dashboardRoutes);

async function seedMachinesIfEmpty() {
  if ((await Machine.countDocuments()) > 0) return;

  await Machine.insertMany([
    {
      machineId: 'M001',
      machineName: 'Industrial Water Pump',
      machineType: 'Water Pump',
      location: 'Production Unit A',
      thresholds: { temperature: { warning: 75, critical: 90 }, pressure: { minimum: 3, maximum: 6 }, vibration: { warning: 4, critical: 7 } },
    },
    {
      machineId: 'M002',
      machineName: 'CNC Milling Spindle',
      machineType: 'CNC Machine',
      location: 'Machining Bay B',
      thresholds: { temperature: { warning: 70, critical: 85 }, pressure: { minimum: 2.5, maximum: 5.5 }, vibration: { warning: 3.5, critical: 6 } },
    },
    {
      machineId: 'M003',
      machineName: 'Centrifugal Air Compressor',
      machineType: 'Compressor',
      location: 'Utility Plant C',
      thresholds: { temperature: { warning: 80, critical: 95 }, pressure: { minimum: 4, maximum: 8.5 }, vibration: { warning: 4.5, critical: 7.5 } },
    },
    {
      machineId: 'M004',
      machineName: 'Hydraulic Press Unit',
      machineType: 'Hydraulic Press',
      location: 'Forming Line A',
      thresholds: { temperature: { warning: 72, critical: 88 }, pressure: { minimum: 3.5, maximum: 7.5 }, vibration: { warning: 4, critical: 6.5 } },
    },
    {
      machineId: 'M005',
      machineName: 'Steam Boiler Turbine',
      machineType: 'Turbine',
      location: 'Power House D',
      thresholds: { temperature: { warning: 85, critical: 100 }, pressure: { minimum: 4.5, maximum: 9 }, vibration: { warning: 3.8, critical: 6.8 } },
    },
  ]);
  console.log('Seeded 5 industrial machines');
}

function startOfflineMonitor() {
  const thresholdSeconds = Number(process.env.OFFLINE_THRESHOLD_SECONDS) || 60;
  setInterval(async () => {
    try {
      const cutoff = new Date(Date.now() - thresholdSeconds * 1000);
      const staleMachines = await Machine.find({
        lastReadingAt: { $ne: null, $lt: cutoff },
        healthState: { $ne: 'Offline' },
      });

      for (const machine of staleMachines) {
        machine.healthState = 'Offline';
        machine.status = 'Offline';
        await machine.save();

        await Alert.create({
          machineId: machine.machineId,
          parameter: 'connectivity',
          observedValue: thresholdSeconds,
          thresholdValue: thresholdSeconds,
          severity: 'High',
          message: `No sensor readings received from ${machine.machineName} (${machine.machineId}) for over ${thresholdSeconds}s. Machine marked Offline.`,
        });
      }
    } catch (err) {
      console.error('Offline monitor error:', err.message);
    }
  }, 15000);
}

function startEmbeddedSimulator() {
  const enabled =
    process.env.ENABLE_EMBEDDED_SIMULATOR === 'true' ||
    (process.env.RENDER === 'true' && process.env.ENABLE_EMBEDDED_SIMULATOR !== 'false');
  if (!enabled) return;

  const profiles = [
    { machineId: 'M001', nomT: 58, nomP: 4.6, nomV: 1.9, t: 58, p: 4.6, v: 1.9 },
    { machineId: 'M002', nomT: 54, nomP: 4.1, nomV: 1.6, t: 54, p: 4.1, v: 1.6 },
    { machineId: 'M003', nomT: 64, nomP: 6.2, nomV: 2.4, t: 64, p: 6.2, v: 2.4 },
    { machineId: 'M004', nomT: 56, nomP: 5.4, nomV: 2.1, t: 56, p: 5.4, v: 2.1 },
    { machineId: 'M005', nomT: 70, nomP: 6.8, nomV: 2.2, t: 70, p: 6.8, v: 2.2 },
  ];
  const clamp = (val, min, max) => Math.min(Math.max(Math.round(val * 100) / 100, min), max);
  const intervalMs = (Number(process.env.SIMULATOR_INTERVAL_SECONDS) || 5) * 1000;

  setInterval(async () => {
    for (const m of profiles) {
      m.t += (m.nomT - m.t) * 0.25 + (Math.random() * 4 - 2);
      m.p += (m.nomP - m.p) * 0.25 + (Math.random() * 0.6 - 0.3);
      m.v += (m.nomV - m.v) * 0.25 + (Math.random() * 0.5 - 0.25);

      const roll = Math.random();
      const temperature = clamp(roll < 0.03 ? m.nomT + 28 + Math.random() * 10 : m.t, 20, 130);
      const vibration = clamp(roll >= 0.03 && roll < 0.06 ? m.nomV + 2.8 + Math.random() * 2.5 : m.v, 0.1, 15);
      const pressure = clamp(roll >= 0.06 && roll < 0.08 ? Math.max(1.2, m.nomP - 2.6) : m.p, 0.5, 15);

      try {
        await recordReading({ machineId: m.machineId, temperature, pressure, vibration });
      } catch (err) {
        console.error('Embedded simulator error:', err.message);
      }
    }
  }, intervalMs);

  console.log(`Embedded simulator started (interval: ${intervalMs / 1000}s)`);
}

const PORT = Number(process.env.PORT) || 5050;

connectDB()
  .then(async () => {
    await seedMachinesIfEmpty();
    startOfflineMonitor();
    startEmbeddedSimulator();
    app.listen(PORT, () => console.log(`Node.js API listening on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
