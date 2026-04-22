# SRS Trainer — How to Run

## Prerequisites

Install these before anything else:

| Tool | Version | Check |
|------|---------|-------|
| Python | 3.10+ | `python --version` |
| Node.js | 18+ | `node --version` |
| npm | 9+ | `npm --version` |
| Java | 11+ | `java --version` (only for SDK generation) |
| sqlite3 | any | `sqlite3 --version` (only for seed data) |

---

## Step 1 — First-time Setup

Open a terminal (Command Prompt or PowerShell) inside the project root:

```
d:\New folder\srs-trainer\
```

Run:

```bat
setupdev.bat
```

This will automatically:
- Create a Python virtual environment (`env/`)
- Install all Python dependencies from `backend/requirements.txt`
- Run Alembic database migrations → creates `backend/srs.db`
- Run `npm install` for the React frontend
- Install `openapi-generator-cli` globally (for SDK generation)

---

## Step 2 — Start the Application

```bat
runapplication.bat
```

Two terminal windows will open:

| Service | URL |
|---------|-----|
| Backend API | http://localhost:8000 |
| Swagger / OpenAPI Docs | http://localhost:8000/docs |
| React Frontend | http://localhost:3000 |

> Open http://localhost:3000 in your browser to use the app.

---

## Step 3 — (Optional) Load Sample Data

To pre-populate the database with 8 words and review history:

```bat
cd backend
sqlite3 srs.db < seed_data.sql
cd ..
```

> Download `sqlite3.exe` from https://sqlite.org/download.html if the command is not found.
> Place it on your PATH or in the `backend/` folder.

---

## Step 4 — (Optional) Run Unit Tests

```bat
cd backend
pytest tests/ -v
cd ..
```

Expected output: all tests pass using an in-memory database (does not touch `srs.db`).

---

## Step 5 — (Optional) Generate & Use the Python SDK

### 5a. Make sure the backend is running first

```bat
runapplication.bat
```

### 5b. Generate the SDK

```bat
generate_sdk.bat
```

This calls OpenAPI Generator against `http://localhost:8000/openapi.json`
and writes the SDK to `srs_sdk/`.

### 5c. Install the SDK

```bat
call env\Scripts\activate
pip install -e srs_sdk
```

### 5d. Run the usage example

```bat
python sdk_usage.py
```

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `python` not found | Add Python to system PATH or use `py` instead |
| `npm` not found | Install Node.js from https://nodejs.org |
| `alembic` not found | Run `call env\Scripts\activate` first |
| Port 8000 already in use | Kill the process: `netstat -ano \| findstr :8000` then `taskkill /PID <pid> /F` |
| Port 3000 already in use | React will prompt to use a different port — press `Y` |
| `sqlite3` not found | Download from https://sqlite.org/download.html |
| SDK generation fails | Ensure backend is running AND Java 11+ is installed |

---

## Quick Reference — API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/words/` | Add a new word |
| `GET` | `/words/due` | Get words due today |
| `POST` | `/words/{id}/review` | Submit score (0–5) |
| `GET` | `/words/history` | View progress & stats |
| `DELETE` | `/words/{id}` | Delete a word |

---

## Frontend Tabs

| Tab | What it does |
|-----|-------------|
| **Review** | Score today's due words using 0–5 buttons |
| **Add Word** | Add new vocabulary (word, definition, language) |
| **Schedule** | See upcoming reviews as colour-coded cards |
| **History** | Accuracy %, streak, difficult words, per-word stats |
