import Machine from '../models/Machine.js';
import Alert from '../models/Alert.js';

let activeDataSource = process.env.ACTIVE_DATA_SOURCE || 'Simulator';

export async function getSummary(req, res) {
  try {
    const [machines, activeAlerts] = await Promise.all([
      Machine.find(),
      Alert.find({ acknowledged: false }),
    ]);

    res.json({
      totalMachines: machines.length,
      healthyMachines: machines.filter((m) => m.healthState === 'Healthy').length,
      warningMachines: machines.filter((m) => m.healthState === 'Warning').length,
      criticalMachines: machines.filter((m) => m.healthState === 'Critical').length,
      offlineMachines: machines.filter((m) => m.healthState === 'Offline').length,
      activeAlertsCount: activeAlerts.length,
      criticalAlertsCount: activeAlerts.filter((a) => a.severity === 'Critical').length,
      activeDataSource,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export function getDataSourceStatus(req, res) {
  res.json({
    activeSource: activeDataSource,
    availableSources: [
      {
        name: 'Simulator',
        status: activeDataSource === 'Simulator' ? 'Active' : 'Standby',
        description: 'Node.js periodic industrial sensor simulator pushing telemetry over REST.',
        isConfigured: true,
      },
      {
        name: 'AvevaPI',
        status: activeDataSource === 'AvevaPI' ? 'Active' : 'Not Configured (Phase 8 Ready)',
        description: 'AVEVA PI Web API integration. Maps PI Points & AF attributes to common SensorReading model.',
        isConfigured: false,
      },
    ],
  });
}

export function setActiveDataSource(req, res) {
  const { sourceName } = req.body || {};
  if (sourceName !== 'Simulator' && sourceName !== 'AvevaPI') {
    return res.status(400).json({ message: "Unsupported data source. Use 'Simulator' or 'AvevaPI'." });
  }
  activeDataSource = sourceName;
  return getDataSourceStatus(req, res);
}
