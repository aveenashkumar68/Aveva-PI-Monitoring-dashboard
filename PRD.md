# Product Requirements Document (PRD)

# Industrial Equipment Monitoring & Predictive Maintenance System

**Project Type:** Full-Stack Industrial IoT Application  
**Version:** 1.0  
**Status:** Planned / In Development  
**Primary Goal:** Real-time industrial equipment monitoring, machine health analysis, and predictive maintenance.

---

## 1. Project Overview

The Industrial Equipment Monitoring & Predictive Maintenance System is a full-stack application designed to monitor industrial machines using real-time sensor data.

The system collects equipment parameters such as temperature, pressure, vibration, and operating status. It processes this information, stores historical readings, identifies abnormal conditions, and generates alerts when machine parameters exceed predefined limits.

The initial version will use a custom-built sensor simulator developed in Node.js to generate realistic industrial machine readings.

In a later phase, the application will support integration with **AVEVA PI System (formerly OSIsoft PI)** through PI Web API to consume actual industrial operational data.

The application will provide a centralized dashboard where users can monitor machines, analyze historical trends, view alerts, and understand equipment health.

## 2. Problem Statement

Industrial organizations operate machines continuously and depend on equipment performance to maintain productivity.

Traditional monitoring approaches may have limitations:

- Machine parameters are not always monitored centrally.
- Abnormal temperature, pressure, or vibration may go unnoticed.
- Historical sensor readings can be difficult to analyze.
- Unexpected equipment failures can cause production downtime.
- Maintenance teams may not receive timely alerts.
- Identifying equipment deterioration before failure can be challenging.

This project aims to address these problems through centralized monitoring, automated threshold-based alerts, historical data analysis, and predictive maintenance capabilities.

## 3. Project Objectives

The main objectives are:

1. Simulate industrial equipment and generate sensor readings.
2. Collect machine parameters at regular intervals.
3. Develop backend APIs to receive and process sensor data.
4. Store current and historical machine readings.
5. Monitor equipment health in near real time.
6. Generate alerts when readings exceed configured thresholds.
7. Display machine information through an interactive dashboard.
8. Analyze historical readings to identify abnormal patterns.
9. Prepare the architecture for future AVEVA PI System integration.
10. Support multiple data sources without changing the dashboard functionality.

## 4. Scope of the Project

### 4.1 Initial Scope (MVP)

The first version will include:

- Node.js-based sensor simulator.
- Multiple simulated industrial machines.
- Temperature, pressure, and vibration readings.
- Node.js / Express REST API.
- Periodic sensor data collection.
- MongoDB (Mongoose) database integration.
- Machine status monitoring.
- Threshold-based alert generation.
- Historical readings.
- React-based monitoring dashboard.
- API testing and documentation.

### 4.2 Future Scope

The following capabilities can be added after completing the MVP:

- AVEVA PI Web API integration.
- Actual industrial sensor data consumption.
- Asset Framework (AF) hierarchy integration.
- Advanced predictive maintenance.
- Machine failure probability estimation.
- Maintenance scheduling.
- User authentication and role-based access.
- Email notifications.
- Advanced reporting and analytics.
- Deployment to a cloud or on-premises environment.

## 5. Target Users

### 5.1 Plant Manager

- Monitor overall equipment performance.
- View machine health.
- Identify machines requiring attention.
- Review equipment alerts.

### 5.2 Maintenance Engineer

- Monitor abnormal machine readings.
- Investigate equipment issues.
- Analyze historical sensor data.
- Track maintenance requirements.

### 5.3 System Administrator

- Manage machine configurations.
- Configure sensor thresholds.
- Manage data sources.
- Monitor application health.

## 6. Technology Stack

| Layer | Technology |
|---|---|
| Sensor Simulator | Node.js |
| Runtime / Platform | Node.js |
| Backend API | Express.js |
| Background Processing | Node.js Scheduled Intervals (`setInterval`) |
| Database | MongoDB (Mongoose) |
| Frontend | React.js |
| Frontend Language | JavaScript |
| UI Styling | Tailwind CSS |
| Charts | Recharts |
| API Testing | Postman |
| Authentication | HTTP Basic Auth (`.env` credentials) |
| Version Control | Git and GitHub |
| Industrial Data Integration | AVEVA PI Web API |

### Technology Selection Rationale

**Node.js & Express:** Used for the sensor simulator and backend REST APIs (`models`, `middleware`, `controllers`, `routes`, `config`).

**MongoDB (Mongoose):** Stores machine information, sensor readings, alerts, and historical data.

**React:** Provides an interactive user interface for equipment monitoring.

**AVEVA PI Web API:** Will be used in the future to retrieve actual industrial operational data from a configured PI System.

## 7. High-Level System Architecture

The system will support two different sensor data sources.

### 7.1 Initial Architecture: Simulated Data

```text
+-----------------------------+
| Node.js Sensor Simulator       |
|                             |
| Temperature                 |
| Pressure                    |
| Vibration                   |
| Machine Status              |
+--------------+--------------+
               |
               | HTTP / REST
               v
+-----------------------------+
| Node.js / Express Web API     |
|                             |
| Data Validation             |
| Business Logic              |
| Health Monitoring           |
| Alert Processing            |
+--------------+--------------+
               |
               v
+-----------------------------+
| MongoDB                     |
|                             |
| Machines                    |
| Sensor Readings             |
| Alerts                      |
+--------------+--------------+
               |
               v
+-----------------------------+
| React Monitoring Dashboard  |
|                             |
| Machine Overview            |
| Live Readings               |
| Historical Charts           |
| Alerts                      |
+-----------------------------+
```

### 7.2 Future Architecture: Actual Industrial Data

```text
+-----------------------------+
| Industrial Equipment        |
|                             |
| Temperature Sensors         |
| Pressure Sensors            |
| Vibration Sensors           |
+--------------+--------------+
               |
               v
+-----------------------------+
| AVEVA PI System             |
|                             |
| PI Data Archive             |
| Asset Framework             |
+--------------+--------------+
               |
               v
+-----------------------------+
| AVEVA PI Web API            |
+--------------+--------------+
               |
               | REST API
               v
+-----------------------------+
| Node.js / Express Backend     |
|                             |
| Data Source Integration     |
| Processing and Validation   |
| Machine Health Analysis     |
+--------------+--------------+
               |
               v
+-----------------------------+
| MongoDB / Application Data  |
+--------------+--------------+
               |
               v
+-----------------------------+
| React Dashboard             |
+-----------------------------+
```

**Important:** The simulator and AVEVA PI System are alternative data sources. They are not separate applications. Both should feed the same backend processing and dashboard interfaces.

Actual PI integration will require access to a configured PI System, PI Web API endpoint, and authorized credentials.

## 8. Functional Requirements

### FR-01: Sensor Simulation

The application must provide a Node.js-based simulator that generates industrial machine readings.

Each simulated machine should generate:

- Temperature (°C)
- Pressure (bar)
- Vibration (mm/s)
- Machine operating status
- Reading timestamp

The simulator should:

- Support multiple machines.
- Generate readings periodically.
- Produce realistic variations in sensor values.
- Simulate occasional abnormal readings.
- Send readings to the backend API.
- Allow configurable simulation intervals.

### FR-02: Machine Management

The backend should maintain machine information.

Each machine should contain:

- Machine ID
- Machine Name
- Machine Type
- Location
- Operating Status
- Installation Date
- Temperature Threshold
- Pressure Threshold
- Vibration Threshold

### FR-03: Sensor Data Collection

The backend must expose APIs to receive sensor readings.

Requirements:

- Accept readings from the simulator.
- Validate incoming data.
- Associate readings with the correct machine.
- Store readings with timestamps.
- Reject invalid or incomplete data.
- Handle API communication errors.

### FR-04: Machine Health Monitoring

The system should evaluate machine health using configured thresholds.

Example:

| Parameter | Normal Range | Warning / Critical Condition |
|---|---|---|
| Temperature | 30–75°C | Above configured limit |
| Pressure | 3–6 bar | Outside configured limits |
| Vibration | 0–4 mm/s | Above configured limit |

These values are initial demonstration settings and must be configurable for different machine types.

Machine health states:

- Healthy
- Warning
- Critical
- Offline

The system should calculate machine status using the latest available sensor readings and configured rules.

### FR-05: Alert Management

The system should automatically generate alerts when sensor readings exceed configured thresholds.

Alert information:

- Alert ID
- Machine ID
- Parameter Name
- Observed Value
- Threshold Value
- Severity
- Alert Message
- Timestamp
- Acknowledgement Status

Alert severity:

- Low
- Medium
- High
- Critical

The dashboard should display active and historical alerts.

### FR-06: Historical Data

The system must store historical sensor readings.

Users should be able to:

- View previous readings.
- Filter by machine.
- Filter by sensor parameter.
- Select a time range.
- Compare sensor trends.
- Identify abnormal reading patterns.

### FR-07: Dashboard

The React dashboard should provide the following sections:

**A. Overview Dashboard**

- Total machines.
- Healthy machines.
- Machines requiring attention.
- Critical machines.
- Active alerts.

**B. Machine Monitoring**

- Machine name and ID.
- Current operating status.
- Latest temperature.
- Latest pressure.
- Latest vibration.
- Overall machine health.

**C. Sensor Analytics**

- Temperature trend chart.
- Pressure trend chart.
- Vibration trend chart.
- Historical sensor readings.

**D. Alert Center**

- Active alerts.
- Alert severity.
- Affected machine.
- Alert timestamp.
- Acknowledgement status.

**E. Machine Details**

A dedicated page for each machine containing its current readings, historical trends, and alert history.

### FR-08: Data Source Management

The application should be designed to support multiple data sources.

Initially:

- Simulated sensor data.

In the future:

- AVEVA PI System data through PI Web API.

The frontend should not need major changes when switching between these data sources.

The backend should handle source-specific communication and convert incoming data into a common internal format.

## 9. Non-Functional Requirements

### Performance

- The dashboard should load efficiently.
- Sensor data should be processed without unnecessary delays.
- API responses should remain consistent under normal project workloads.
- Historical data queries should support time-based filtering.

### Reliability

- Invalid readings should not corrupt stored data.
- API failures should be logged.
- Temporary communication failures should not crash the application.
- Background processing should handle exceptions.

### Scalability

- The architecture should support multiple machines.
- Additional sensor parameters should be easy to introduce.
- New data sources should be addable without rewriting the complete application.

### Maintainability

- Separate simulator, backend, and frontend modules.
- Use reusable services and components.
- Keep environment-specific configuration outside source code.
- Document APIs and important setup steps.

### Security

- Validate incoming API requests.
- Store credentials in environment variables or secure configuration.
- Protect administrative endpoints.
- Use authentication and authorization when user management is introduced.
- Never expose PI System credentials in frontend code.

## 10. Database Design

MongoDB will be used for application data storage.

### Collection 1: Machines

Example document:

```json
{
  "machineId": "M001",
  "machineName": "Industrial Water Pump",
  "machineType": "Water Pump",
  "location": "Production Unit A",
  "status": "Running",
  "thresholds": {
    "temperature": {
      "warning": 75,
      "critical": 90
    },
    "pressure": {
      "minimum": 3,
      "maximum": 6
    },
    "vibration": {
      "warning": 4,
      "critical": 7
    }
  }
}
```

### Collection 2: SensorReadings

Example document:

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

### Collection 3: Alerts

Example document:

```json
{
  "machineId": "M001",
  "parameter": "temperature",
  "observedValue": 92.5,
  "thresholdValue": 90,
  "severity": "Critical",
  "message": "Machine temperature exceeded the critical threshold.",
  "acknowledged": false,
  "timestamp": "2026-12-19T10:30:00Z"
}
```

The database schema may be refined during implementation.

Recommended indexes:

- Machines: `machineId` (unique).
- SensorReadings: `machineId` and `timestamp`.
- Alerts: `machineId`, `timestamp`, and `acknowledged`.

## 11. Backend API Requirements

The Node.js / Express backend should expose REST endpoints.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/machines` | Get all machines |
| GET | `/api/machines/{id}` | Get machine details |
| POST | `/api/machines` | Register a machine |
| PUT | `/api/machines/{id}` | Update machine configuration |
| POST | `/api/sensor-readings` | Receive sensor readings |
| GET | `/api/sensor-readings/latest` | Get latest readings |
| GET | `/api/sensor-readings/{machineId}` | Get machine readings |
| GET | `/api/alerts` | Get all alerts |
| GET | `/api/alerts/active` | Get active alerts |
| PATCH | `/api/alerts/{id}/acknowledge` | Acknowledge an alert |
| GET | `/api/dashboard/summary` | Get dashboard summary |

Additional query parameters should support date ranges and filtering where required.

Example:

`GET /api/sensor-readings/M001?from=2026-12-01&to=2026-12-19`

## 12. Predictive Maintenance Requirements

The initial version will use rule-based monitoring.

For example:

- If temperature exceeds its warning threshold, generate a warning.
- If temperature exceeds its critical threshold, generate a critical alert.
- If vibration continuously increases, flag the machine for inspection.
- If readings stop arriving for a configured duration, mark the machine as offline.

A later version may introduce machine-learning-based predictive maintenance.

Potential future capabilities:

- Sensor anomaly detection.
- Equipment failure prediction.
- Remaining Useful Life (RUL) estimation.
- Historical failure pattern analysis.
- Maintenance recommendation generation.

**Note:** Threshold-based alerts are not machine-learning predictions. The project should only claim predictive analytics after implementing and evaluating an actual prediction or anomaly-detection model.

## 13. Project Development Phases

### Phase 1: C# and .NET Fundamentals

Learn:

- C# syntax.
- Variables and data types.
- Conditions and loops.
- Methods and parameters.
- Classes and objects.
- Object-oriented programming.
- Collections.
- Exception handling.
- LINQ.
- Async/Await.

**Deliverable:** Basic C# programs and understanding of the .NET environment.

### Phase 2: Sensor Simulator

Build:

- Machine model.
- Sensor reading model.
- Random sensor value generation.
- Periodic data generation.
- Multiple machine simulation.
- HTTP communication with backend.

**Deliverable:** Working C# sensor simulator.

### Phase 3: ASP.NET Core Web API

Build:

- ASP.NET Core project.
- REST API endpoints.
- Request validation.
- Business logic.
- Machine management.
- Sensor data ingestion.

**Deliverable:** Backend API capable of receiving simulator data.

### Phase 4: MongoDB Integration

Build:

- MongoDB connection.
- Machine collection.
- Sensor readings collection.
- Alerts collection.
- Historical data retrieval.
- Database indexing.

**Deliverable:** Persistent storage of machine and sensor data.

### Phase 5: Machine Health and Alert Engine

Build:

- Threshold configuration.
- Machine health calculation.
- Alert generation.
- Offline detection.
- Alert acknowledgement.

**Deliverable:** Working machine monitoring and alert system.

### Phase 6: React Dashboard uSing stitch MCP

Build:

- Dashboard layout.
- Machine overview.
- Machine details page.
- Sensor charts.
- Historical data filters.
- Alert center.

**Deliverable:** Interactive industrial monitoring dashboard.

### Phase 7: Testing and Documentation

Perform:

- API testing using Postman.
- Unit testing using xUnit.
- Simulator testing.
- Database testing.
- Error handling validation.
- End-to-end workflow testing.

**Deliverable:** Tested and documented application.

### Phase 8: AVEVA PI Integration

Learn and implement:

- PI System fundamentals.
- PI Data Archive.
- PI Points.
- Asset Framework.
- PI Web API.
- Authentication and authorization.
- Reading actual PI values.
- Mapping PI data into the application's common data model.

Optional additional learning:

- AVEVA PI AF SDK.
- .NET-based PI System interaction.

**Deliverable:** A backend capable of consuming data from a configured AVEVA PI System.

## 14. Acceptance Criteria

The MVP will be considered complete when:

1. The C# simulator successfully generates readings.
2. Multiple machines can be simulated.
3. Sensor readings reach the ASP.NET Core API.
4. The backend validates incoming readings.
5. Valid readings are saved in MongoDB.
6. Latest machine readings can be retrieved through APIs.
7. Machine health is calculated using configured thresholds.
8. Abnormal readings generate alerts.
9. Historical sensor data can be retrieved.
10. The React dashboard displays machine information.
11. Sensor charts show historical trends.
12. Active alerts are visible on the dashboard.
13. The system handles invalid requests and common failures.
14. Project setup and API documentation are available.

## 15. Suggested Folder Structure

The proposed repository structure:

```text
IndustrialEquipmentMonitoring/
│
├── simulator/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── simulator.js
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── App.jsx
│   └── package.json
│
├── docs/
│   ├── architecture.md
│   ├── api-documentation.md
│   └── database-design.md
│
├── PRD.md
└── README.md
```

This is the planned final structure. Individual folders will be created as their respective development phases begin.

## 16. Risks and Dependencies

| Risk / Dependency | Mitigation |
|---|---|
| No access to actual industrial equipment | Use a sensor simulator initially |
| No access to an AVEVA PI Server | Develop and test PI integration when an authorized environment becomes available |
| Invalid sensor readings | Add validation and error handling |
| Database performance issues | Add indexes and optimize queries |
| API communication failures | Implement logging and retry handling where appropriate |
| Unrealistic sensor data | Use configurable ranges and simulation patterns |
| False alerts | Make thresholds configurable and test alert rules |

## 17. Future Enhancements

Possible future improvements include:

- Real-time updates using SignalR or WebSockets.
- Machine-learning-based anomaly detection.
- Predictive maintenance recommendations.
- Maintenance history tracking.
- Equipment downtime analytics.
- Role-based access control.
- Email and notification services.
- Advanced industrial reporting.
- Docker-based deployment.
- CI/CD pipeline.
- Integration with additional industrial data platforms.

## 18. Final Project Goal

The final goal is to develop a practical industrial monitoring platform that demonstrates:

- C# and .NET development.
- ASP.NET Core Web API development.
- Background processing.
- REST API integration.
- MongoDB database design.
- Real-time sensor data processing.
- Industrial equipment monitoring.
- Alert and health management.
- React dashboard development.
- AVEVA PI System integration concepts.

The project should demonstrate how data generated by industrial equipment can be collected, processed, stored, monitored, and presented through a centralized application.

**End of Document**