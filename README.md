# SRS Trainer — Spaced Repetition Vocabulary System

A full-stack vocabulary training application that uses the **SM-2 spaced
repetition algorithm** to schedule word reviews based on recall quality.

---

## 📸 Screenshots

### ➕ Add Word
![Add Word](./assets/Add_word.png)

### 🔁 Review Session
![Review](./assets/Review.png)

### 📊 History
![History1](./assets/History_1.png)

![History2](./assets/History_2.png)


### 📅 Schedule
![Schedule](./assets/Schedule.png)

---

## Tech Stack

| Layer     | Technology                            |
|-----------|---------------------------------------|
| Backend   | FastAPI + SQLAlchemy + SQLite         |
| Migrations| Alembic                               |
| Frontend  | React 19 + Axios                      |
| SDK       | OpenAPI Generator CLI (Python client) |
| Tests     | pytest + FastAPI TestClient           |

---

## Project Structure

```
srs-trainer/
├── backend/
│   ├── main.py              # FastAPI app entry point
│   ├── database.py          # SQLAlchemy engine + session
│   ├── models.py            # ORM models: Word, Review
│   ├── schemas.py           # Pydantic request/response models
│   ├── crud.py              # DB operations
│   ├── sm2.py               # SM-2 algorithm
│   ├── routers/
│   │   └── words.py         # /words/* route handlers
│   ├── alembic/             # Migrations
│   │   └── versions/
│   │       └── 0001_initial_tables.py
│   ├── alembic.ini
│   ├── requirements.txt
│   ├── seed_data.sql        # Sample test data
│   └── tests/
│       ├── conftest.py      # Fixtures (in-memory test DB)
│       └── test_words.py    # Unit tests
├── frontend/
│   └── src/
│       ├── App.js
│       ├── api/axiosClient.js
│       └── components/
│           ├── AddWord.jsx
│           ├── ReviewSession.jsx
│           ├── HistoryView.jsx
│           └── UpcomingSchedule.jsx
├── setupdev.bat             # One-time environment setup
├── runapplication.bat       # Start backend + frontend
├── generate_sdk.bat         # Generate Python SDK via OpenAPI Generator
└── sdk_usage.py             # SDK usage example
```

---

## Prerequisites

- Python 3.10+
- Node.js 18+ and npm
- Java 11+ (required by OpenAPI Generator CLI for SDK generation)

---

## Quick Start

### 1. Setup (run once)

```bat
setupdev.bat
```

This will:
- Create a Python virtual environment (`env/`)
- Install all Python dependencies
- Run Alembic migrations to create `srs.db`
- Run `npm install` for the frontend
- Install `openapi-generator-cli` globally (optional, for SDK)

### 2. Start the application

```bat
runapplication.bat
```

Opens two terminal windows:
- **Backend** → http://localhost:8000
- **Frontend** → http://localhost:3000

### 3. Swagger UI (OpenAPI docs)

Visit **http://localhost:8000/docs** to explore and test all endpoints
interactively.

---

## API Endpoints

| Method | Path                      | Description                          |
|--------|---------------------------|--------------------------------------|
| POST   | `/words/`                 | Add a new vocabulary word            |
| GET    | `/words/due`              | Get words due for review today       |
| POST   | `/words/{id}/review`      | Submit review result (score 0–5)     |
| GET    | `/words/history`          | Learning history and performance     |
| DELETE | `/words/{id}`             | Delete a word                        |

---

## SM-2 Algorithm Rules

| Score | Outcome                                      |
|-------|----------------------------------------------|
| 5     | Large interval increase (EF increases)       |
| 4     | Moderate increase                            |
| 3     | Slight increase (EF unchanged)               |
| 0–2   | **Reset** — interval = 1 day, repetition = 0 |

Fields tracked per review: `interval`, `easiness_factor`, `repetition`,
`next_review`.

---

## Database Migrations (Alembic)

```bash
cd backend

# Apply all pending migrations
alembic upgrade head

# Create a new migration after model changes
alembic revision --autogenerate -m "describe change"

# Roll back one step
alembic downgrade -1
```

---

## Load Sample Data

```bash
cd backend
sqlite3 srs.db < seed_data.sql
```

This inserts 8 vocabulary words with realistic review history so you can
explore all features immediately.

---

## Running Tests

```bash
cd backend
pytest tests/ -v
```

Tests use an **in-memory SQLite database** — no state is shared with `srs.db`.

---

## Platform SDK (Python)

### Generate

Make sure the backend is running, then:

```bat
generate_sdk.bat
```

The SDK is written to `srs_sdk/`. Install it:

```bash
pip install -e srs_sdk
```

### Use

```python
from srs_sdk.api.words_api import WordsApi
from srs_sdk import ApiClient, Configuration

config = Configuration(host="http://localhost:8000")
api    = WordsApi(ApiClient(config))

# List due words
due = api.get_due_words_due_get()
print(due)
```

Run the full example:

```bash
python sdk_usage.py
```

---

## Frontend Tabs

| Tab       | Description                                      |
|-----------|--------------------------------------------------|
| Review    | Score today's due words (0–5 buttons)            |
| Add Word  | Add new vocabulary with definition & language    |
| Schedule  | Visual upcoming review calendar (cards)          |
| History   | Stats: accuracy %, streak, difficult words table |


