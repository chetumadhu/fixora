# Fixora
### Diagnose First. Book Only When Needed.

Fixora is an AI-assisted Smart Home Service Platform. Instead of pushing every user
straight to a paid technician visit, Fixora's AI troubleshooting assistant tries to
solve the problem first — and only recommends booking a verified technician when the
issue genuinely needs a professional.

This repository contains the **complete source code** for a production-quality MVP:
a FastAPI backend, a React + Tailwind frontend, a normalized PostgreSQL schema, sample
data, a Postman collection, and full project documentation.

---

## 1. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router, Tailwind CSS, Framer Motion, React Icons, Chart.js |
| Backend | FastAPI (Python) |
| Database | PostgreSQL |
| Auth | JWT + bcrypt |
| Maps | Leaflet + OpenStreetMap (library included, ready to wire into technician location) |
| Charts | Chart.js (via react-chartjs-2) |
| API testing | Postman collection included |

---

## 2. Project Structure

```
fixora/
├── backend/                 FastAPI application
│   ├── app/
│   │   ├── main.py          App entrypoint, router registration, CORS
│   │   ├── config.py        Environment-based settings
│   │   ├── database.py      SQLAlchemy engine/session
│   │   ├── models.py        ORM models (Users, Bookings, Technicians, etc.)
│   │   ├── schemas.py       Pydantic request/response schemas
│   │   ├── auth.py          Password hashing, JWT issuing/verification, role guards
│   │   ├── ai/
│   │   │   └── troubleshoot_engine.py   Rule-based AI diagnosis engine
│   │   └── routers/
│   │       ├── auth.py          Register / login / forgot-password
│   │       ├── troubleshoot.py  AI diagnosis endpoints
│   │       ├── services.py      Categories & services
│   │       ├── technicians.py   Technician profile & listings
│   │       ├── bookings.py      Booking lifecycle
│   │       ├── customers.py     Profile, reviews, complaints, notifications
│   │       └── admin.py         Admin analytics & management
│   ├── seed.py               Seeds admin, categories, services, demo accounts
│   ├── requirements.txt
│   └── .env.example
├── frontend/                 React + Tailwind application
│   └── src/
│       ├── pages/            Landing, Login, Register, Troubleshoot, Dashboards, etc.
│       ├── components/       Navbar, Footer, ProtectedRoute, StatusBadge
│       ├── context/          AuthContext, ThemeContext (dark/light mode)
│       └── api/axios.js      Configured API client (JWT auto-attached)
├── database/
│   ├── schema.sql             Full normalized PostgreSQL schema
│   └── seed.sql               Sample data (categories, services)
├── postman/
│   └── Fixora.postman_collection.json
└── docs/                       Full documentation set (this folder)
```

---

## 3. Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL 14+

### 3.1 Database setup

```bash
# Create the database and a dedicated user
createdb fixora_db
psql fixora_db -c "CREATE USER fixora_user WITH PASSWORD 'fixora_pass';"
psql fixora_db -c "GRANT ALL PRIVILEGES ON DATABASE fixora_db TO fixora_user;"
```

You do **not** need to run `database/schema.sql` manually — the backend creates all
tables automatically on first run via SQLAlchemy. `database/schema.sql` is provided
for review, grading, and manual setup if you prefer.

### 3.2 Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env with your actual DATABASE_URL and a strong SECRET_KEY

# Creates tables + seeds admin, categories, services, and demo accounts
python seed.py

uvicorn app.main:app --reload --port 8000
```

The API is now live at `http://localhost:8000`, with interactive docs at
`http://localhost:8000/docs` (Swagger UI) and `http://localhost:8000/redoc`.

### 3.3 Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
# VITE_API_BASE_URL should point at your backend, e.g. http://localhost:8000

npm run dev
```

The app is now live at `http://localhost:5173`.

---

## 4. Demo Accounts (after running `seed.py`)

| Role | Email | Password |
|---|---|---|
| Super Admin | admin@fixora.com | madhuri123@ |
| Technician (pre-approved) | rajesh.electrician@fixora.com | technician123 |
| Customer | demo.customer@fixora.com | customer123 |

New technician sign-ups start in **Pending** status and must be approved from the
Admin Dashboard → Technicians tab before they can log in.

---

## 5. The AI Troubleshooting Engine

The core USP of Fixora lives in `backend/app/ai/troubleshoot_engine.py`. It's a
rule-based decision-tree engine: each supported problem (fan not working, water
leakage, AC not cooling, etc.) is modeled as a tree of guided questions. Every path
through the tree ends in an **outcome** — either a safe DIY fix (no booking needed)
or a clear explanation of why a technician is required, with an estimated price range.

It's intentionally structured behind a stable interface —
`get_first_question(problem_key)` and `get_next_step(problem_key, question_id, answer)`
— so it can be swapped for an LLM-backed engine later (e.g. calling the Anthropic API
with the same conversation trail) without touching any router or frontend code.

---

## 6. Booking Workflow

```
Customer → AI Diagnosis → Problem Solved?
                              │
                 ┌────────────┴────────────┐
                Yes                         No
                 │                           │
              Finished                  Book Technician
                                              │
                                     Technician Accepts/Rejects
                                              │
                                        Service In Progress
                                              │
                                          Completed
                                              │
                                       Rating & Review
```

Every status transition is enforced server-side (see `VALID_TECH_TRANSITIONS` in
`backend/app/routers/bookings.py`) so a booking can't skip from `pending` straight to
`completed`, for example.

---

## 7. Further Documentation

See the `docs/` folder for:
- `SRS.md` — Software Requirements Specification
- `ER_DIAGRAM.md` — Entity-Relationship diagram (Mermaid source, renders on GitHub)
- `API_DOCUMENTATION.md` — Full REST API reference
- `DFD.md` — Data Flow Diagrams
- `USE_CASE_DIAGRAM.md` — Use case diagram and actor/action matrix
- `FOLDER_STRUCTURE.md` — Annotated folder structure
- `PROJECT_REPORT.md` — Full written project report
- `PPT_CONTENT.md` — Slide-by-slide content for a presentation deck
- `VIVA_QUESTIONS.md` — Likely viva/defense questions with model answers

---

## 8. Notes on Production Hardening

This is an MVP built for demonstration and grading. Before real-world deployment,
you'd want to additionally:
- Replace `Base.metadata.create_all()` with proper Alembic migrations
- Move the in-memory password-reset code store to Redis or email delivery
- Add file storage (S3 or similar) for technician ID uploads and avatars, rather than
  the demo placeholder
- Add rate limiting and stricter CORS rules for production domains
- Add automated tests (pytest for backend, React Testing Library for frontend)

---

© 2026 Fixora. All Rights Reserved. Developed by Madhuri Shewale.
