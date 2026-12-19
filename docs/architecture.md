# System Architecture

## Overview

The Industrial Equipment Monitoring & Predictive Maintenance System is a modular, three-tier application built with Node.js, MongoDB, and React to ingest real-time equipment telemetry, evaluate machine health against configurable thresholds, persist historical readings and alerts, and visualize live operations.

## Component Topology

```text
+-----------------------------------+
| Data Source Layer                 |
| - Node.js Sensor Simulator (MVP)  |
| - AVEVA PI Web API (Phase 8)      |
+-----------------+-----------------+
                  | HTTP / REST (JSON + Basic Auth)
                  v
+-----------------------------------+
| Node.js / Express Web API         |
| - config/db.js (MongoDB/Mongoose) |
| - middleware/auth.js (.env auth)  |
| - routes/ & controllers/          |
| - models/ (Machine, Reading,Alert)|
+-----------------+-----------------+
                  | Mongoose
                  v
+-----------------------------------+
| MongoDB Database                  |
| - Machines                        |
| - SensorReadings                  |
| - Alerts                          |
+-----------------+-----------------+
                  | REST / JSON
                  v
+-----------------------------------+
| React Monitoring Dashboard        |
| - Login & Auth Session            |
| - Overview & KPIs                 |
| - Machine Details & Thresholds    |
| - Historical Sensor Analytics     |
| - Alert Center & Data Sources     |
+-----------------------------------+
```

## Security

- API endpoints (except `POST /api/auth/login`) are protected by `middleware/auth.js`.
- `ADMIN_USERNAME` and `ADMIN_PASSWORD` are stored in `.env` (excluded from Git via `.gitignore`) and verified using `crypto.timingSafeEqual` over SHA-256 digests.
