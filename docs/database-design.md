# Database Design (MongoDB)

Database Name: `IndustrialEquipmentMonitoring`

## Collections

### 1. `Machines`

Stores machine metadata, current operating/health state, last reading timestamp, and configurable alert thresholds.

- **Unique Index**: `idx_machineId_unique` on `{ machineId: 1 }`

### 2. `SensorReadings`

Stores time-series telemetry ingested from the simulator or future AVEVA PI Web API adapter.

- **Compound Index**: `idx_readings_machine_timestamp` on `{ machineId: 1, timestamp: -1 }`

### 3. `Alerts`

Stores threshold violations, predictive vibration trend flags, and offline connectivity alerts.

- **Compound Index**: `idx_alerts_machine_timestamp_ack` on `{ machineId: 1, timestamp: -1, acknowledged: 1 }`

Indexes are automatically created on API startup by `MongoDbContext.EnsureIndexesAsync()`.
