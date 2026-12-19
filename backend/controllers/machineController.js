import Machine from '../models/Machine.js';

export async function getAllMachines(req, res) {
  try {
    const machines = await Machine.find().sort({ machineId: 1 });
    res.json(machines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function getMachineById(req, res) {
  try {
    const machine = await Machine.findOne({ machineId: req.params.id });
    if (!machine) return res.status(404).json({ message: `Machine '${req.params.id}' not found.` });
    res.json(machine);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function createMachine(req, res) {
  try {
    const { machineId, machineName, machineType, location, status, thresholds } = req.body;
    if (!machineId || !machineName || !machineType || !location) {
      return res.status(400).json({ message: 'machineId, machineName, machineType, and location are required.' });
    }

    const existing = await Machine.findOne({ machineId: machineId.trim() });
    if (existing) {
      return res.status(409).json({ message: `Machine '${machineId}' already exists.` });
    }

    const machine = await Machine.create({
      machineId: machineId.trim(),
      machineName: machineName.trim(),
      machineType: machineType.trim(),
      location: location.trim(),
      status: status || 'Running',
      thresholds,
    });

    res.status(201).json(machine);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function updateMachine(req, res) {
  try {
    const machine = await Machine.findOne({ machineId: req.params.id });
    if (!machine) return res.status(404).json({ message: `Machine '${req.params.id}' not found.` });

    const { machineName, machineType, location, status, thresholds } = req.body;
    if (machineName) machine.machineName = machineName.trim();
    if (machineType) machine.machineType = machineType.trim();
    if (location) machine.location = location.trim();
    if (status) machine.status = status.trim();
    if (thresholds) machine.thresholds = thresholds;

    await machine.save();
    res.json(machine);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}
