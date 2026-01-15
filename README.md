# CareAlert

Healthcare appointment reminder and management system.

## Overview

CareAlert helps clinic coordinators manage patient appointments and automate reminder workflows. It tracks appointment status, queues multi-channel reminders (SMS and email), and simulates patient responses — all in one dashboard.

## Features

- **Dashboard** — Live stats, appointment volume chart, and department breakdown pie chart
- **Appointments** — Full table with status filters (confirmed, pending, no-show, rescheduled, cancelled)
- **Reminder Queue** — Automated 72h, 24h, and 2h reminders with one-click send simulation
- **Patient Response Simulator** — Confirm, reschedule, or cancel from simulated patient responses
- **Message Log** — Chronological log of all SMS and email communications
- **Calendar View** — Monthly calendar with per-day appointment dots
- **New Appointments** — Form to schedule appointments for any department and doctor
- **Reschedule Picker** — Time-slot picker for rescheduling with automatic reminder reset
- **8 Departments** — Cardiology, Orthopedics, Dermatology, Pediatrics, Neurology, General Medicine, Oncology, ENT

## Tech Stack

- React 18
- Vite
- Tailwind CSS
- Recharts (data visualization)
- Lucide React (icons)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to view the app.

## Build

```bash
npm run build
```

Output is placed in the `dist/` directory.
