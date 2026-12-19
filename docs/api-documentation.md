# REST API Documentation

Base URL (Development): `http://localhost:5050`  
Swagger UI: `http://localhost:5050/swagger`

## Machines

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/machines` | List all registered machines |
| `GET` | `/api/machines/{id}` | Get machine details by `machineId` (e.g., `M001`) |
| `POST` | `/api/machines` | Register a new machine |
| `PUT` | `/api/machines/{id}` | Update machine metadata or alert thresholds |

## Sensor Readings

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/sensor-readings` | Ingest a sensor reading, evaluate health, and generate alerts |
| `GET` | `/api/sensor-readings/latest` | Get all machines with their latest sensor reading |
| `GET` | `/api/sensor-readings/{machineId}?from=&to=&limit=200` | Get historical readings for a machine in chronological order |

### Example `POST /api/sensor-readings`

```json
{
  "machineId": "M001",
  "temperature": 68.5,
  "pressure": 5.2,
  "vibration": 2.1,
  "machineStatus": "Running",
  "source": "Simulator",
  "timestamp": "2026-12-19T10:30:00Z"
}
```

## Alerts

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/alerts?machineId=&severity=&acknowledged=&limit=200` | Query alerts with optional filters |
| `GET` | `/api/alerts/active` | Get all unacknowledged alerts |
| `PATCH` | `/api/alerts/{id}/acknowledge` | Acknowledge an alert by ID |

## Dashboard & Data Sources

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard/summary` | Get fleet KPI counts and active data source |
| `GET` | `/api/data-sources/status` | Inspect Simulator and AVEVA PI data source status |
| `POST` | `/api/data-sources/active` | Switch active source mode (`Simulator` or `AvevaPI`) |
