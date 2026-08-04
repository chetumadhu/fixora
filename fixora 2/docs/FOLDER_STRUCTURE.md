# Folder Structure — Fixora

```
fixora/
│
├── README.md                          Root setup & overview (start here)
├── .gitignore
│
├── backend/                           FastAPI application (Python)
│   ├── requirements.txt               Python dependencies
│   ├── .env.example                   Environment variable template
│   ├── seed.py                        Seeds admin/categories/services/demo accounts
│   └── app/
│       ├── main.py                    FastAPI app instance, CORS, router registration
│       ├── config.py                  Pydantic Settings (reads .env)
│       ├── database.py                SQLAlchemy engine, session factory, Base
│       ├── models.py                  ORM models: User, Technician, Booking, Service,
│       │                              ServiceCategory, Review, Complaint,
│       │                              DiagnosisSession, Notification
│       ├── schemas.py                 Pydantic request/response models
│       ├── auth.py                    bcrypt hashing, JWT creation/verification,
│       │                              get_current_user / require_role dependencies
│       ├── ai/
│       │   └── troubleshoot_engine.py Rule-based diagnosis decision trees
│       └── routers/
│           ├── auth.py                /api/auth/*
│           ├── troubleshoot.py        /api/troubleshoot/*
│           ├── services.py            /api/services/*
│           ├── technicians.py         /api/technicians/*
│           ├── bookings.py            /api/bookings/*
│           ├── customers.py           /api/profile, /api/reviews, /api/complaints,
│           │                          /api/notifications
│           └── admin.py               /api/admin/*
│
├── frontend/                          React + Vite + Tailwind application
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js             Custom brand color palette, dark mode via class
│   ├── postcss.config.js
│   ├── index.html
│   ├── .env.example
│   └── src/
│       ├── main.jsx                   App bootstrap: Router + Theme + Auth providers
│       ├── App.jsx                    Route definitions
│       ├── index.css                  Tailwind layers + reusable utility classes
│       ├── api/
│       │   └── axios.js               Configured Axios instance (auto JWT attach)
│       ├── context/
│       │   ├── AuthContext.jsx        login / registerCustomer / registerTechnician / logout
│       │   └── ThemeContext.jsx       Dark/light mode toggle, persisted to localStorage
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── Footer.jsx
│       │   ├── ProtectedRoute.jsx     Route guard by auth + role
│       │   └── StatusBadge.jsx        Color-coded status pill
│       └── pages/
│           ├── Landing.jsx            Hero, categories, how-it-works, testimonials, FAQ
│           ├── Login.jsx
│           ├── Register.jsx           Customer/Technician toggle registration
│           ├── ForgotPassword.jsx
│           ├── Troubleshoot.jsx       AI diagnosis question flow
│           ├── CustomerDashboard.jsx
│           ├── BookingFlow.jsx        Category → service → technician → confirm
│           ├── BookingHistory.jsx
│           ├── BookingDetails.jsx     Cancel / review / complaint actions
│           ├── Profile.jsx
│           ├── TechnicianDashboard.jsx  Requests / active / completed / reviews tabs
│           ├── AdminDashboard.jsx     Analytics + full management tabs
│           └── NotFound.jsx
│
├── database/
│   ├── schema.sql                     Full PostgreSQL DDL (tables, enums, indexes, FKs)
│   └── seed.sql                       Sample categories/services (SQL form)
│
├── postman/
│   └── Fixora.postman_collection.json Full API collection, organized by module
│
└── docs/
    ├── SRS.md
    ├── ER_DIAGRAM.md
    ├── USE_CASE_DIAGRAM.md
    ├── DFD.md
    ├── API_DOCUMENTATION.md
    ├── FOLDER_STRUCTURE.md            (this file)
    ├── PROJECT_REPORT.md
    ├── PPT_CONTENT.md
    └── VIVA_QUESTIONS.md
```

## Architectural Notes

- **Backend follows an MVC-equivalent layering**: `models.py` (Model), route handlers
  in `routers/*.py` (Controller), and the React frontend (View) — with `schemas.py`
  acting as the DTO/validation boundary between the database layer and the API layer.
- **Every router is scoped to a single resource area** (auth, bookings, technicians,
  admin, etc.), making it straightforward to locate and extend functionality.
- **The frontend mirrors this by resource**: one page per major screen, shared UI in
  `components/`, and cross-cutting concerns (auth state, theme) in `context/`.
