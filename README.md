# CareAlert

**Automated appointment reminders that reduce no-shows and keep patients informed.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_App-blue?style=for-the-badge)](https://care-alert.netlify.app)

![Demo](docs/demo.png)

[![MIT License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![Recharts](https://img.shields.io/badge/Recharts-3-22C55E?style=flat-square)](https://recharts.org)

---

## Live Demo

**[https://care-alert.netlify.app](https://care-alert.netlify.app)**

Create appointments, trigger the automated reminder pipeline, simulate patient responses, and track no-show rates — all from a single coordinator dashboard.

---

## Features

- **Appointment Management** — Create and manage appointments across 8 medical departments with full patient details
- **Automated Reminder Queue** — Three-stage reminder schedule fires automatically based on appointment time:
  - 72 hours before — initial confirmation request
  - 24 hours before — follow-up reminder
  - 2 hours before — final check-in nudge
- **Patient Response Simulation** — Simulate patient actions to test the full reminder pipeline:
  - Confirm, Reschedule, or Cancel
- **No-Show Tracking** — Automatic no-show flagging for unresponded appointments; no-show rate surfaced in dashboard KPIs
- **Reschedule Flow** — Date/time picker with automatic reminder reset for rescheduled appointments
- **Message Log** — Full SMS and email history per appointment with delivery status indicators
- **Calendar View** — Monthly calendar with appointment-count dots and day-level drill-down
- **Analytics Dashboard** — Recharts-powered charts for appointment volume trends and department-level breakdown

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS 4 |
| Icons | Lucide React |
| Charts | Recharts 3 |
| Reminder Engine | Client-side scheduler (time-delta based) |
| Deployment | Netlify |

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
git clone https://github.com/yourusername/care-alert.git
cd care-alert
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## Project Structure

```
care-alert/
├── public/                 # Static assets
├── src/
│   ├── assets/             # Images and icons
│   ├── App.jsx             # Appointment logic, reminder engine, dashboard
│   ├── App.css             # Component styles
│   ├── main.jsx            # React entry point
│   └── index.css           # Global styles / Tailwind base
├── index.html
├── vite.config.js
├── tailwind.config.js
└── package.json
```

The reminder engine in `App.jsx` calculates the delta between the current time and each appointment time to determine which reminders are due. Patient response actions update appointment status and clear the pending reminder queue. All state is managed in React — no external state library.

---

## Departments Supported

Emergency Medicine · Internal Medicine · Cardiology · Orthopedics · Neurology · Pediatrics · Oncology · Obstetrics & Gynecology

---

## Reminder Timeline

```
Appointment at T
├── T - 72h  →  "Your appointment is in 3 days. Please confirm."
├── T - 24h  →  "Reminder: your appointment is tomorrow."
└── T - 2h   →  "Your appointment is in 2 hours. See you soon."

No response after T  →  Status flagged as NO-SHOW
```

---

## License

MIT © 2026
