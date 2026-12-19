import Machine from '../models/Machine.js';
import SensorReading from '../models/SensorReading.js';
import Alert from '../models/Alert.js';

function evaluateHealth(reading, thresholds, recentReadings = []) {
  const triggers = [];
  if (String(reading.machineStatus).toLowerCase() === 'offline') {
    return { healthState: 'Offline', triggers };
  }

  if (reading.temperature >= thresholds.temperature.critical) {
    triggers.push({
      parameter: 'temperature',
      observedValue: reading.temperature,
      thresholdValue: thresholds.temperature.critical,
      severity: 'Critical',
      message: `Machine temperature (${reading.temperature.toFixed(1)} °C) exceeded critical threshold (${thresholds.temperature.critical.toFixed(1)} °C).`,
    });
  } else if (reading.temperature >= thresholds.temperature.warning) {
    triggers.push({
      parameter: 'temperature',
      observedValue: reading.temperature,
      thresholdValue: thresholds.temperature.warning,
      severity: 'High',
      message: `Machine temperature (${reading.temperature.toFixed(1)} °C) exceeded warning threshold (${thresholds.temperature.warning.toFixed(1)} °C).`,
    });
  }

  if (reading.pressure < thresholds.pressure.minimum) {
    triggers.push({
      parameter: 'pressure',
      observedValue: reading.pressure,
      thresholdValue: thresholds.pressure.minimum,
      severity: 'Medium',
      message: `Machine pressure (${reading.pressure.toFixed(2)} bar) dropped below minimum threshold (${thresholds.pressure.minimum.toFixed(2)} bar).`,
    });
  } else if (reading.pressure > thresholds.pressure.maximum) {
    triggers.push({
      parameter: 'pressure',
      observedValue: reading.pressure,
      thresholdValue: thresholds.pressure.maximum,
      severity: 'High',
      message: `Machine pressure (${reading.pressure.toFixed(2)} bar) exceeded maximum threshold (${thresholds.pressure.maximum.toFixed(2)} bar).`,
    });
  }

  if (reading.vibration >= thresholds.vibration.critical) {
    triggers.push({
      parameter: 'vibration',
      observedValue: reading.vibration,
      thresholdValue: thresholds.vibration.critical,
      severity: 'Critical',
      message: `Machine vibration (${reading.vibration.toFixed(2)} mm/s) exceeded critical threshold (${thresholds.vibration.critical.toFixed(2)} mm/s).`,
    });
  } else if (reading.vibration >= thresholds.vibration.warning) {
    triggers.push({
      parameter: 'vibration',
      observedValue: reading.vibration,
      thresholdValue: thresholds.vibration.warning,
      severity: 'High',
      message: `Machine vibration (${reading.vibration.toFixed(2)} mm/s) exceeded warning threshold (${thresholds.vibration.warning.toFixed(2)} mm/s).`,
    });
  } else if (recentReadings.length >= 3) {
    const prev = [...recentReadings].sort((a, b) => a.timestamp - b.timestamp).slice(-3).map((r) => r.vibration);
    if (prev[0] < prev[1] && prev[1] < prev[2] && prev[2] < reading.vibration && reading.vibration - prev[0] >= 0.5) {
      triggers.push({
        parameter: 'vibration',
        observedValue: reading.vibration,
        thresholdValue: thresholds.vibration.warning,
        severity: 'Low',
        message: `Vibration has continuously increased over the last 4 readings (latest: ${reading.vibration.toFixed(2)} mm/s). Schedule preventive inspection.`,
      });
    }
  }

  const healthState = triggers.some((t) => t.severity === 'Critical')
    ? 'Critical'
    : triggers.length > 0
      ? 'Warning'
      : 'Healthy';

  return { healthState, triggers };
}

export async function recordReading({ machineId, temperature, pressure, vibration, machineStatus = 'Running', source = 'Simulator', timestamp }) {
  const machine = await Machine.findOne({ machineId });
  if (!machine) return null;

  const recentReadings = await SensorReading.find({ machineId }).sort({ timestamp: -1 }).limit(3);

  const reading = await SensorReading.create({
    machineId,
    temperature: Math.round(temperature * 100) / 100,
    pressure: Math.round(pressure * 100) / 100,
    vibration: Math.round(vibration * 100) / 100,
    machineStatus,
    source,
    timestamp: timestamp ? new Date(timestamp) : new Date(),
  });

  const evaluation = evaluateHealth(reading, machine.thresholds, recentReadings);

  machine.status = machineStatus;
  machine.healthState = evaluation.healthState;
  machine.lastReadingAt = reading.timestamp;
  await machine.save();

  const createdAlerts = [];
  const cooldownSince = new Date(Date.now() - 5 * 60 * 1000);

  for (const trigger of evaluation.triggers) {
    const exists = await Alert.exists({
      machineId,
      parameter: trigger.parameter,
      severity: trigger.severity,
      acknowledged: false,
      timestamp: { $gte: cooldownSince },
    });

    if (!exists) {
      const alert = await Alert.create({
        machineId,
        ...trigger,
        acknowledged: false,
        timestamp: reading.timestamp,
      });
      createdAlerts.push(alert);
    }
  }

  return { reading, healthState: evaluation.healthState, alertsGenerated: createdAlerts.length, alerts: createdAlerts };
}

export async function ingestReading(req, res) {
  try {
    const { machineId, temperature, pressure, vibration, machineStatus = 'Running', source = 'Simulator', timestamp } = req.body;

    if (!machineId || ![temperature, pressure, vibration].every((v) => typeof v === 'number' && Number.isFinite(v))) {
      return res.status(400).json({ message: 'Valid machineId and numeric temperature, pressure, vibration are required.' });
    }
    if (temperature < -50 || temperature > 500 || pressure < 0 || pressure > 200 || vibration < 0 || vibration > 100) {
      return res.status(400).json({ message: 'Sensor values are outside valid physical bounds.' });
    }

    const result = await recordReading({ machineId, temperature, pressure, vibration, machineStatus, source, timestamp });
    if (!result) {
      return res.status(404).json({ message: `Machine '${machineId}' was not found.` });
    }

    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function getLatestReadings(req, res) {
  try {
    const machines = await Machine.find().sort({ machineId: 1 });
    const result = await Promise.all(
      machines.map(async (m) => {
        const latestReading = await SensorReading.findOne({ machineId: m.machineId }).sort({ timestamp: -1 });
        return {
          machineId: m.machineId,
          machineName: m.machineName,
          machineType: m.machineType,
          location: m.location,
          status: m.status,
          healthState: m.healthState,
          thresholds: m.thresholds,
          latestReading,
        };
      })
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function getReadingsByMachine(req, res) {
  try {
    const { machineId } = req.params;
    const { from, to, limit = 200 } = req.query;

    const machine = await Machine.findOne({ machineId });
    if (!machine) return res.status(404).json({ message: `Machine '${machineId}' not found.` });

    const query = { machineId };
    if (from || to) {
      query.timestamp = {};
      if (from) query.timestamp.$gte = new Date(from);
      if (to) query.timestamp.$lte = new Date(to);
    }

    const parsedLimit = Math.min(Math.max(Number(limit) || 200, 1), 1000);
    const readings = await SensorReading.find(query).sort({ timestamp: -1 }).limit(parsedLimit);
    res.json(readings.reverse());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}
