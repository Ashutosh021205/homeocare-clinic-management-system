# HomeoCare Clinic Management System - Deployment Guide

This workspace features a highly responsive, professional medical full-stack layout integrating Node.js + Express and React (Vite/Tailwind). The blueprint is configured to transition seamlessly to a clustered container or virtual host.

---

## 📅 Phased Development Sprint Board

To facilitate organized, incremental testing, the clinic deployment flow has been organized into logical sprints:

| Sprint | Milestones & Deliverables | Status |
| :--- | :--- | :--- |
| **Sprint 1** | Primary Clinical Authentication & Session Management (`Login.tsx`, Users) | **COMPLETED** |
| **Sprint 2** | Patients Ledger & Chronic Case taking (`Patients.tsx`, `PatientProfile.tsx`) | **COMPLETED** |
| **Sprint 3** | Interactive Calendar & Bookings Manager (`Appointments.tsx`) | **COMPLETED** |
| **Sprint 4** | Communications Engine & Remedy Inventory Control (`FollowUps.tsx`, `Inventory.tsx`) | **COMPLETED** |
| **Sprint 5** | Clinical Reports, Audit trail, Database Backups (`Reports.tsx`, Audit logs) | **COMPLETED** |
| **Sprint 6** | Relational Schemas, Docker containers, Cloud VPS Deployment | **READY TO ROLL** |

---

## 1. Quick Local Execution

Launch the sandbox clinical environment immediately on your machine:

```bash
# 1. Install dependencies
npm install

# 2. Spin up full-stack dev servers (Client on Vite + Server listening on 3000)
npm run dev
```

---

## 2. Docker Orchestration

Trigger the unified production-ready clinical container image with a single command:

```bash
# Spin up the fully compiled clinical cluster
docker-compose up --build -d
```
The application will serve immediately at `http://localhost:3000`.

---

## 3. Transitioning Sandbox JSON Database to MySQL

The sandboxed system utilizes a reactive file-based database for immediate preview capabilities (`/server/db.ts`). To transition to a persistent MySQL base in production:

1.  Run the `/mysql_schema.sql` script on your active MySQL server.
2.  Install the MySQL client dependency:
    ```bash
    npm install mysql2
    ```
3.  Rewrite `/server/db.ts` to establish database connection pooling:
    ```typescript
    import mysql from 'mysql2/promise';

    const dbPool = mysql.createPool({
      host: process.env.MYSQL_HOST || 'localhost',
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || 'secret',
      database: process.env.MYSQL_DATABASE || 'homeocare_clinic',
      waitForConnections: true,
      connectionLimit: 10
    });

    // Replace the class methods with sql query strings
    // e.g. dbPool.query('SELECT * FROM patients WHERE full_name LIKE ?', [`%${search}%`]);
    ```

---

## 4. Deploying to Cloud Providers

### A. Deploy Full-stack to Render / Fly.io / Railway (Highly Recommended)
Full-stack apps serving custom servers (Express/Vite) can be deployed easily with a single Git repository:

1.  Go to [Render.com](https://render.com) and create a **Web Service**.
2.  Link your Github Repo.
3.  Set active Environment Configs:
    *   **Runtime:** `Node`
    *   **Build Command:** `npm run build`
    *   **Start Command:** `npm run start`
4.  Configure Required Environment Variables in settings:
    *   `NODE_ENV` = `production`
    *   `GEMINI_API_KEY` = *[Your Google AI Studio Key]*

### B. Split Frontend and Backend Deployment
If you desire separate cloud units (e.g. static CDN + backend container):

*   **Vite Static Frontend (Vercel / Netlify / Cloudflare Pages):**
    *   Build command: `vite build`
    *   Output folder: `dist/`
    *   Note: Since routing is handled via SPA client-side routes, configure the hosting provider's rewrite rules to proxy unknown paths to `/index.html`.

*   **Node.js Backend API (Render / Heroku / AWS ECS):**
    *   Start command: `node dist/server.cjs`
    *   Host API routes separated under `/api/*`.
