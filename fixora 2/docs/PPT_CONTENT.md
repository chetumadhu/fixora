# Presentation Content — Fixora
*(Slide-by-slide content — paste into PowerPoint/Google Slides, or ask Claude to
generate an actual .pptx file from this outline.)*

---

### Slide 1 — Title
**Fixora**
*Diagnose First. Book Only When Needed.*
AI-Assisted Smart Home Service Platform
Developed by Madhuri Shewale

---

### Slide 2 — The Problem
- Difficulty finding reliable home service professionals
- Fraud and fake service providers
- No pricing transparency until after the visit
- Zero initial troubleshooting guidance
- Technicians called out for issues fixable at home in minutes

---

### Slide 3 — The Solution
Fixora is an **AI-first** home services platform.
1. Describe your problem
2. AI asks guided troubleshooting questions
3. Get a DIY fix, **or** a clear reason a technician is needed — with price range
4. Book only if truly necessary

---

### Slide 4 — Unique Selling Proposition
> "Diagnose First. Book Only When Needed."

Unlike Urban Company / Housejoy-style platforms that route every request straight to
a paid visit, Fixora tries to solve the problem for free, first.

---

### Slide 5 — User Roles
| Role | Key Capability |
|---|---|
| Customer | Diagnose, book, track, review |
| Technician | Accept jobs, manage status, get reviewed |
| Super Admin | Approve technicians, moderate, view analytics |

---

### Slide 6 — AI Troubleshooting Engine
- Rule-based decision-tree engine (6 problem types modeled)
- Every path ends in: DIY fix **or** technician-required + price estimate
- Structured for a future LLM upgrade without changing the API

---

### Slide 7 — Booking Workflow
```
Customer → AI Diagnosis → Solved? 
   Yes → Done, no booking
   No  → Book Technician → Accept → In Progress → Completed → Review
```

---

### Slide 8 — Tech Stack
- **Frontend:** React, Tailwind CSS, Framer Motion, React Icons, Chart.js
- **Backend:** FastAPI (Python)
- **Database:** PostgreSQL
- **Auth:** JWT + bcrypt
- **Maps:** Leaflet + OpenStreetMap

---

### Slide 9 — Database Design
- 9 normalized tables, UUID primary keys for user-facing entities
- Enum-constrained status fields (booking, technician, complaint)
- One review per booking enforced at the DB level

*(Insert ER diagram image — export from docs/ER_DIAGRAM.md via mermaid.live)*

---

### Slide 10 — Admin Dashboard
- Real-time analytics: customers, technicians, bookings, revenue, complaints
- Technician approval queue
- Full platform moderation (customers, bookings, reviews, complaints)

*(Insert dashboard screenshot)*

---

### Slide 11 — UI/UX Highlights
- Design inspiration: Urban Company, Airbnb, Linear, Notion
- Light & dark mode
- Smooth Framer Motion animations
- Fully responsive, mobile-first layouts

*(Insert landing page screenshot)*

---

### Slide 12 — Security
- bcrypt password hashing
- JWT bearer-token authentication
- Role-based route guards on every protected endpoint
- Server-side booking-status state machine (prevents invalid transitions)

---

### Slide 13 — Future Scope
- LLM-backed diagnosis for open-ended problem descriptions
- Live technician GPS tracking via Leaflet
- Payment gateway integration
- SMS/email notification delivery

---

### Slide 14 — Conclusion
Fixora demonstrates a complete, production-quality full-stack MVP with a genuinely
useful AI-first differentiator — not a cosmetic feature, but the core of the product
experience.

---

### Slide 15 — Thank You / Q&A
**Fixora**
*Diagnose First. Book Only When Needed.*
