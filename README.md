<<<<<<< HEAD
# Smart Vehicle Management

Fleetwise is a professional fleet operations workspace for vehicle owners, logistics teams, and fleet administrators.

## Current delivery

- React + Vite operations dashboard
- Responsive navigation for Dashboard, Vehicles, Drivers, Fuel logs, Maintenance, Documents, Alerts, and Reports
- Dashboard KPIs for total, active, maintenance, and expiring-document counts
- Fuel expense trend chart
- Priority alert feed for insurance, service, license, and fuel anomalies
- Vehicle directory with search and status display
- Maven-ready Spring Boot API foundation with in-memory vehicle endpoints

## Architecture

```text
frontend (React)
    -> REST API
backend (Spring Boot)
    -> MySQL (production target)
```

The first slice intentionally uses local UI data while the API contract is established. This keeps the product reviewable before authentication, migrations, and GPS providers are introduced.

## Run frontend

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal.

## Backend prerequisites

Install Maven 3.9+ and MySQL 8+. Java 25 is detected on the current machine. Then:

```powershell
cd backend
mvn spring-boot:run
```

The API runs on `http://localhost:8080`.

## API foundation

- `GET /api/vehicles` returns the current vehicle directory
- `GET /api/dashboard/summary` returns dashboard KPI values
- `GET /api/health` returns service health

## Delivery sequence

1. Domain migrations and MySQL repositories
2. Vehicle and driver CRUD with validation
3. Fuel, maintenance, and document workflows
4. Scheduled expiry alerts and abnormal-fuel rules
5. Spring Security JWT, roles, audit events, and API integration in React
6. Reports, exports, notifications, and optional GPS adapter

GPS and AI stay behind interfaces so they can be added without coupling the core fleet records to a provider.
=======
# Smart-Vehicle-Management
>>>>>>> 2e9c331141a11d0c8c9a04bfaf42ec9d5567ae48
