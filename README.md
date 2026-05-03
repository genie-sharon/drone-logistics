# AEROCHAIN — Secure Drone Management System v2.0

A production-grade, cyberpunk-themed full-stack drone management system with blockchain-based storage, real-time WebSocket tracking, and a stunning futuristic UI.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS + Framer Motion |
| Map | React-Leaflet |
| State | Zustand + TanStack Query |
| Backend | FastAPI (Python) |
| Database | SQLite (blockchain + drone_movements) |
| Encryption | AES-256 + RSA |
| Real-time | WebSocket |

---

## Quick Start

### 1. Start the Backend

```bash
cd drone-system
chmod +x start_backend.sh
./start_backend.sh
```

Backend runs at: `http://localhost:8000`
API Docs: `http://localhost:8000/docs`

### 2. Start the Frontend

```bash
cd drone-system
chmod +x start_frontend.sh
./start_frontend.sh
```

Frontend runs at: `http://localhost:3000`

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register-drone` | Register a new drone |
| GET | `/drones` | Get all drones with positions |
| GET | `/blockchain` | Get all blockchain blocks (decrypted) |
| GET | `/verify-blockchain` | Verify blockchain integrity |
| POST | `/start-simulation` | Start drone movement simulation |
| POST | `/stop-simulation` | Stop simulation |
| GET | `/simulation-status` | Check if simulation is running |
| POST | `/clear-db` | Clear all database records |
| GET | `/stats` | Get system statistics |
| GET | `/logs` | Get system logs |
| WS | `/ws/drones` | Live drone position updates |

---

## Pages

- **Dashboard** — Mission control with live charts, stats, and recent transactions
- **Drone Tracking** — Interactive Leaflet map with animated drone markers and trail paths
- **Registration** — Animated form to register new drones with AES encryption
- **Blockchain Explorer** — Browse all blocks with expandable details and verification
- **Admin Panel** — Start/stop simulation, clear database, view system logs

---

## Project Structure

```
drone-system/
├── backend/
│   ├── main.py              # FastAPI app with all endpoints + WebSocket
│   ├── requirements.txt
│   └── drones_blockchain.db # SQLite database
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Topbar.jsx
│   │   │   └── StatCard.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── DroneTracking.jsx
│   │   │   ├── Registration.jsx
│   │   │   ├── BlockchainExplorer.jsx
│   │   │   └── AdminPanel.jsx
│   │   ├── hooks/
│   │   │   └── useWebSocket.js
│   │   ├── store/
│   │   │   └── droneStore.js
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── start_backend.sh
├── start_frontend.sh
└── README.md
```
