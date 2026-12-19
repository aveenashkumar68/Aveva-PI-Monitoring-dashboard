import Alert from '../models/Alert.js';

export async function getAllAlerts(req, res) {
  try {
    const { machineId, severity, acknowledged, limit = 200 } = req.query;
    const query = {};
    if (machineId) query.machineId = machineId;
    if (severity) query.severity = severity;
    if (acknowledged !== undefined && acknowledged !== '') {
      query.acknowledged = acknowledged === 'true';
    }

    const parsedLimit = Math.min(Math.max(Number(limit) || 200, 1), 500);
    const alerts = await Alert.find(query).sort({ timestamp: -1 }).limit(parsedLimit);
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function getActiveAlerts(req, res) {
  try {
    const alerts = await Alert.find({ acknowledged: false }).sort({ timestamp: -1 });
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function acknowledgeAlert(req, res) {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { acknowledged: true, acknowledgedAt: new Date() },
      { new: true }
    );
    if (!alert) return res.status(404).json({ message: `Alert '${req.params.id}' not found.` });
    res.json({ message: 'Alert acknowledged.', id: alert.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}
