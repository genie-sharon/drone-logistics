import asyncio
import base64
import hashlib
import json
import logging
import os
import random
import sqlite3
import time
import threading
from datetime import datetime
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from Crypto.Cipher import AES
from Crypto.Util.Padding import pad, unpad

# ─────────────────────────────────────────────────────────────────────────────
# Configuration
# ─────────────────────────────────────────────────────────────────────────────
DB_FILE = "drones_blockchain.db"
AES_KEY = bytes.fromhex("1cc05731ad7921413e30a730c2f9d97c6def93c359ad03e971d7ccbc57f20a90")
STORAGE_AES_KEY = bytes.fromhex("5d41402abc4b2a76b9719d911017c5925d41402abc4b2a76b9719d911017c592")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("drone-api")

# ─────────────────────────────────────────────────────────────────────────────
# App Setup
# ─────────────────────────────────────────────────────────────────────────────
app = FastAPI(title="Secure Drone Management API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────────────────────────────────────
# In-memory state
# ─────────────────────────────────────────────────────────────────────────────
simulation_running = False
simulation_thread: Optional[threading.Thread] = None
system_logs: List[Dict] = []
connected_websockets: List[WebSocket] = []


# ─────────────────────────────────────────────────────────────────────────────
# Models
# ─────────────────────────────────────────────────────────────────────────────
class DroneRegistration(BaseModel):
    drone_id: str
    owner: str
    model: str
    speed: float = 60.0


# ─────────────────────────────────────────────────────────────────────────────
# Crypto helpers
# ─────────────────────────────────────────────────────────────────────────────
def aes_encrypt_storage(data: str) -> str:
    iv = os.urandom(16)
    cipher = AES.new(STORAGE_AES_KEY, AES.MODE_CBC, iv)
    encrypted = cipher.encrypt(pad(data.encode(), AES.block_size))
    return base64.b64encode(iv + encrypted).decode()


def aes_decrypt_storage(encrypted_data: str) -> str:
    raw = base64.b64decode(encrypted_data)
    iv, ct = raw[:16], raw[16:]
    cipher = AES.new(STORAGE_AES_KEY, AES.MODE_CBC, iv)
    return unpad(cipher.decrypt(ct), AES.block_size).decode()


# ─────────────────────────────────────────────────────────────────────────────
# Database helpers
# ─────────────────────────────────────────────────────────────────────────────
def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS blockchain (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tx_id TEXT UNIQUE,
            prev_hash TEXT,
            timestamp TEXT,
            encrypted_data TEXT
        )
    """)
    cur.execute("""
        CREATE TABLE IF NOT EXISTS drone_movements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            drone_id TEXT UNIQUE,
            model TEXT,
            owner TEXT,
            speed REAL DEFAULT 60.0,
            latitude REAL,
            longitude REAL,
            timestamp TEXT
        )
    """)
    conn.commit()
    conn.close()
    _add_log("system", "Database initialized")


def get_last_block_hash() -> str:
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT tx_id, encrypted_data, timestamp FROM blockchain ORDER BY id DESC LIMIT 1")
    row = cur.fetchone()
    conn.close()
    if row:
        return hashlib.sha256(f"{row['tx_id']}{row['encrypted_data']}{row['timestamp']}".encode()).hexdigest()
    return "0" * 64


def store_drone_block(drone_data: dict):
    conn = get_db()
    cur = conn.cursor()
    tx_id = hashlib.sha256(json.dumps(drone_data, sort_keys=True).encode()).hexdigest()
    prev_hash = get_last_block_hash()
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    encrypted = aes_encrypt_storage(json.dumps(drone_data))
    cur.execute(
        "INSERT OR IGNORE INTO blockchain (tx_id, prev_hash, timestamp, encrypted_data) VALUES (?, ?, ?, ?)",
        (tx_id, prev_hash, timestamp, encrypted),
    )
    conn.commit()
    conn.close()
    return tx_id


def store_drone_movement(drone_id: str, model: str, owner: str, speed: float):
    conn = get_db()
    cur = conn.cursor()
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    lat = random.uniform(10.99, 11.07)
    lng = random.uniform(76.96, 77.07)
    cur.execute("""
        INSERT INTO drone_movements (drone_id, model, owner, speed, latitude, longitude, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(drone_id) DO NOTHING
    """, (drone_id, model, owner, speed, lat, lng, timestamp))
    conn.commit()
    conn.close()


# ─────────────────────────────────────────────────────────────────────────────
# Logging helper
# ─────────────────────────────────────────────────────────────────────────────
def _add_log(level: str, message: str):
    entry = {
        "level": level,
        "message": message,
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    }
    system_logs.append(entry)
    if len(system_logs) > 200:
        system_logs.pop(0)
    logger.info(f"[{level.upper()}] {message}")


# ─────────────────────────────────────────────────────────────────────────────
# Simulation
# ─────────────────────────────────────────────────────────────────────────────
def _simulation_loop():
    global simulation_running
    _add_log("info", "Drone simulation started")
    while simulation_running:
        conn = get_db()
        cur = conn.cursor()
        cur.execute("SELECT drone_id FROM drone_movements")
        drones = [r["drone_id"] for r in cur.fetchall()]
        conn.close()
        for did in drones:
            if not simulation_running:
                break
            lat = random.uniform(10.99, 11.07)
            lng = random.uniform(76.96, 77.07)
            ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            conn = get_db()
            conn.execute(
                "UPDATE drone_movements SET latitude=?, longitude=?, timestamp=? WHERE drone_id=?",
                (lat, lng, ts, did),
            )
            conn.commit()
            conn.close()
        time.sleep(3)
    _add_log("info", "Drone simulation stopped")


async def _broadcast_drone_positions():
    """Broadcast live positions to all WebSocket clients every 3 seconds."""
    while True:
        await asyncio.sleep(3)
        if not connected_websockets:
            continue
        conn = get_db()
        cur = conn.cursor()
        cur.execute("SELECT drone_id, model, owner, speed, latitude, longitude, timestamp FROM drone_movements")
        rows = cur.fetchall()
        conn.close()
        payload = json.dumps(
            [dict(r) for r in rows],
            default=str,
        )
        dead = []
        for ws in connected_websockets:
            try:
                await ws.send_text(payload)
            except Exception:
                dead.append(ws)
        for ws in dead:
            connected_websockets.remove(ws)


# ─────────────────────────────────────────────────────────────────────────────
# Startup
# ─────────────────────────────────────────────────────────────────────────────
@app.on_event("startup")
async def startup():
    init_db()
    asyncio.create_task(_broadcast_drone_positions())
    _add_log("system", "FastAPI server started")


# ─────────────────────────────────────────────────────────────────────────────
# REST Endpoints
# ─────────────────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok", "timestamp": datetime.now().isoformat()}


@app.post("/register-drone")
def register_drone(payload: DroneRegistration):
    drone_data = {
        "drone_id": payload.drone_id,
        "owner": payload.owner,
        "model": payload.model,
        "speed": payload.speed,
        "timestamp": time.time(),
    }
    # check duplicate
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT drone_id FROM drone_movements WHERE drone_id=?", (payload.drone_id,))
    if cur.fetchone():
        conn.close()
        raise HTTPException(400, f"Drone '{payload.drone_id}' already registered")
    conn.close()

    tx_id = store_drone_block(drone_data)
    store_drone_movement(payload.drone_id, payload.model, payload.owner, payload.speed)
    _add_log("success", f"Drone registered: {payload.drone_id} | Owner: {payload.owner}")
    return {"success": True, "tx_id": tx_id, "message": "Drone registered successfully"}


@app.get("/blockchain")
def get_blockchain():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT id, tx_id, prev_hash, timestamp, encrypted_data FROM blockchain ORDER BY id ASC")
    rows = cur.fetchall()
    conn.close()
    blocks = []
    for r in rows:
        try:
            decrypted = aes_decrypt_storage(r["encrypted_data"])
            data = json.loads(decrypted)
        except Exception as e:
            data = {"error": str(e)}
        blocks.append({
            "id": r["id"],
            "tx_id": r["tx_id"],
            "prev_hash": r["prev_hash"],
            "timestamp": r["timestamp"],
            "data": data,
        })
    return {"blocks": blocks, "total": len(blocks)}


@app.get("/verify-blockchain")
def verify_blockchain():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT id, tx_id, prev_hash, timestamp, encrypted_data FROM blockchain ORDER BY id ASC")
    blocks = cur.fetchall()
    conn.close()
    valid = True
    compromised_at = None
    for i in range(1, len(blocks)):
        prev = blocks[i - 1]
        expected = hashlib.sha256(
            f"{prev['tx_id']}{prev['encrypted_data']}{prev['timestamp']}".encode()
        ).hexdigest()
        if blocks[i]["prev_hash"] != expected:
            valid = False
            compromised_at = blocks[i]["id"]
            break
    status = "valid" if valid else "compromised"
    _add_log("info" if valid else "error", f"Blockchain verification: {status}")
    return {"valid": valid, "status": status, "compromised_at": compromised_at, "total_blocks": len(blocks)}


@app.get("/drones")
def get_drones():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT drone_id, model, owner, speed, latitude, longitude, timestamp FROM drone_movements")
    rows = [dict(r) for r in cur.fetchall()]
    conn.close()
    return {"drones": rows, "total": len(rows), "active": sum(1 for d in rows if d.get("latitude") is not None)}


@app.post("/start-simulation")
def start_simulation():
    global simulation_running, simulation_thread
    if simulation_running:
        raise HTTPException(400, "Simulation already running")
    simulation_running = True
    simulation_thread = threading.Thread(target=_simulation_loop, daemon=True)
    simulation_thread.start()
    return {"success": True, "message": "Simulation started"}


@app.post("/stop-simulation")
def stop_simulation():
    global simulation_running
    if not simulation_running:
        raise HTTPException(400, "Simulation is not running")
    simulation_running = False
    return {"success": True, "message": "Simulation stopped"}


@app.get("/simulation-status")
def simulation_status():
    return {"running": simulation_running}


@app.post("/clear-db")
def clear_db():
    conn = get_db()
    conn.execute("DELETE FROM blockchain")
    conn.execute("DELETE FROM drone_movements")
    conn.commit()
    conn.close()
    _add_log("warning", "All database tables cleared")
    return {"success": True, "message": "Database cleared"}


@app.get("/logs")
def get_logs():
    return {"logs": list(reversed(system_logs))}


@app.get("/stats")
def get_stats():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT COUNT(*) as cnt FROM blockchain")
    bc_count = cur.fetchone()["cnt"]
    cur.execute("SELECT COUNT(*) as cnt FROM drone_movements")
    drone_count = cur.fetchone()["cnt"]
    cur.execute("SELECT COUNT(*) as cnt FROM drone_movements WHERE latitude IS NOT NULL")
    active_count = cur.fetchone()["cnt"]
    conn.close()
    v = verify_blockchain()
    return {
        "total_drones": drone_count,
        "active_drones": active_count,
        "blockchain_blocks": bc_count,
        "blockchain_status": v["status"],
        "simulation_running": simulation_running,
    }


# ─────────────────────────────────────────────────────────────────────────────
# WebSocket
# ─────────────────────────────────────────────────────────────────────────────
@app.websocket("/ws/drones")
async def ws_drones(ws: WebSocket):
    await ws.accept()
    connected_websockets.append(ws)
    _add_log("info", f"WebSocket client connected (total: {len(connected_websockets)})")
    try:
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        connected_websockets.remove(ws)
        _add_log("info", "WebSocket client disconnected")
