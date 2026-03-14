# Skynet EPR – Electronic Progress & Performance Record

A full-stack web application for AIRMAN Academy to manage student & instructor performance records.

## What's Implemented

- **Level 1 (Core EPR App)** — full implementation
- **Level 2 – Option A**: Progress Summary & Analytics (`GET /api/epr/summary/:personId` + frontend Performance Snapshot card)
- **Level 2 – Option B**: Instructor vs Student role-based UX (mock session switcher in UI + backend access checks)
- **Level 2 – Option C**: AI-Assist stub for EPR remarks (rule-based with optional Anthropic API if `ANTHROPIC_API_KEY` is set)

---

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Backend  | Node.js, TypeScript, Express, Knex, PostgreSQL |
| Frontend | React, TypeScript, Vite, Tailwind CSS |

---

## Prerequisites

- Node.js >= 18
- PostgreSQL >= 14
- npm or pnpm

---

## Setup

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE skynet_epr;
```

### 3. Environment Variables

Copy and fill in the backend `.env`:

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=skynet_epr
DB_USER=postgres
DB_PASSWORD=your_password
PORT=4000
# Optional – enables real AI remarks via Claude API
ANTHROPIC_API_KEY=
```

### 4. Run Migrations

```bash
cd backend
npm run migrate
```

### 5. Seed Data

```bash
cd backend
npm run seed
```

This seeds: 1 admin, 3 instructors, 8 students, 2 courses, enrollments, and EPR records.

### 6. Start Backend & Frontend

```bash
# Terminal 1 – Backend (http://localhost:4000)
cd backend
npm run dev

# Terminal 2 – Frontend (http://localhost:5173)
cd frontend
npm run dev
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/people` | List people (`?role=student\|instructor&search=`) |
| GET | `/api/epr?personId=` | EPR list for a person |
| GET | `/api/epr/:id` | Single EPR detail |
| POST | `/api/epr` | Create new EPR |
| PATCH | `/api/epr/:id` | Update EPR |
| GET | `/api/epr/summary/:personId` | Performance analytics (Level 2A) |
| POST | `/api/epr/assist` | AI-suggested remarks (Level 2C) |

---

## How I Used AI in This Project

**Tool:** Claude (Anthropic)

- Scaffolded the initial Knex migration boilerplate and seed data structure
- Helped draft TypeScript interfaces to ensure type consistency across BE/FE
- Generated Tailwind CSS layout structure for the split-pane UI
- Assisted in writing the SQL aggregate queries for the Level 2A summary endpoint
- Reviewed validation logic for edge cases (date ordering, rating bounds)

All generated code was reviewed, understood, and manually adjusted to fit the project architecture and requirements.
