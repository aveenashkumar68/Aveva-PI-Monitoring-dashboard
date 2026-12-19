import 'dotenv/config';

const API_URL = (process.env.API_URL || 'http://localhost:5050').replace(/\/$/, '');
const INTERVAL_MS = (Number(process.env.INTERVAL_SECONDS) || 5) * 1000;
const RUN_ONCE = process.argv.includes('--once');

const username = process.env.ADMIN_USERNAME || '';
const password = process.env.ADMIN_PASSWORD || '';
const authHeader = 'Basic ' + Buffer.from(`${username}:${password}`, 'utf8').toString('base64');

const machines = [
  { machineId: 'M001', nominalTemp: 58, nominalPressure: 4.6, nominalVibration: 1.9, temp: 58, pressure: 4.6, vibration: 1.9 },
  { machineId: 'M002', nominalTemp: 54, nominalPressure: 4.1, nominalVibration: 1.6, temp: 54, pressure: 4.1, vibration: 1.6 },
  { machineId: 'M003', nominalTemp: 64, nominalPressure: 6.2, nominalVibration: 2.4, temp: 64, pressure: 6.2, vibration: 2.4 },
  { machineId: 'M004', nominalTemp: 56, nominalPressure: 5.4, nominalVibration: 2.1, temp: 56, pressure: 5.4, vibration: 2.1 },
  { machineId: 'M005', nominalTemp: 70, nominalPressure: 6.8, nominalVibration: 2.2, temp: 70, pressure: 6.8, vibration: 2.2 },
];

const clamp = (val, min, max) => Math.min(Math.max(Math.round(val * 100) / 100, min), max);

function nextReading(m) {
  m.temp += (m.nominalTemp - m.temp) * 0.25 + (Math.random() * 4 - 2);
  m.pressure += (m.nominalPressure - m.pressure) * 0.25 + (Math.random() * 0.6 - 0.3);
  m.vibration += (m.nominalVibration - m.vibration) * 0.25 + (Math.random() * 0.5 - 0.25);

  let temperature = m.temp;
  let pressure = m.pressure;
  let vibration = m.vibration;

  const roll = Math.random();
  if (roll < 0.03) temperature = m.nominalTemp + 28 + Math.random() * 10;
  else if (roll < 0.06) vibration = m.nominalVibration + 2.8 + Math.random() * 2.5;
  else if (roll < 0.08) pressure = Math.max(1.2, m.nominalPressure - 2.6);

  return {
    machineId: m.machineId,
    temperature: clamp(temperature, 20, 130),
    pressure: clamp(pressure, 0.5, 15),
    vibration: clamp(vibration, 0.1, 15),
    machineStatus: 'Running',
    source: 'Simulator',
    timestamp: new Date().toISOString(),
  };
}

async function sendBatch() {
  let sent = 0;
  for (const m of machines) {
    const payload = nextReading(m);
    try {
      const res = await fetch(`${API_URL}/api/sensor-readings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHeader,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) sent++;
      else console.warn(`[WARN] ${payload.machineId} -> HTTP ${res.status}`);
    } catch (err) {
      console.error(`[ERROR] ${payload.machineId}: ${err.message}`);
    }
    console.log(
      `${payload.machineId} | Temp: ${payload.temperature.toFixed(2)} °C | Press: ${payload.pressure.toFixed(2)} bar | Vib: ${payload.vibration.toFixed(2)} mm/s`
    );
  }
  console.log(`--- Batch complete: ${sent}/${machines.length} delivered ---\n`);
}

async function main() {
  console.log(`Node.js Sensor Simulator -> ${API_URL} (interval: ${INTERVAL_MS / 1000}s)`);
  await sendBatch();
  if (RUN_ONCE) return;
  setInterval(sendBatch, INTERVAL_MS);
}

main();
