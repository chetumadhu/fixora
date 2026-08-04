# Project Report — Fixora
### AI-Assisted Smart Home Service Platform

---

## 1. Abstract

Home service marketplaces today largely operate on a single model: a user reports a
problem, and the platform immediately routes them toward booking a paid technician
visit — regardless of whether the issue could be resolved without one. This creates
friction (unnecessary visits, opaque pricing, wasted time) and erodes trust.

**Fixora** addresses this by inserting an AI-assisted diagnostic step before any
booking is suggested. Users describe their problem, answer a short series of guided
questions, and receive either a safe do-it-yourself fix or a clear, price-transparent
recommendation to book a verified technician. Fixora only converts to a paid booking
when the problem genuinely requires one — "Diagnose First. Book Only When Needed."

This report documents the problem context, system design, implementation, and
evaluation of the Fixora MVP: a full-stack application built with FastAPI, PostgreSQL,
and React.

---

## 2. Problem Statement

Homeowners seeking help with common issues (electrical faults, plumbing leaks, AC
problems, appliance repairs, etc.) face several recurring problems:

1. **Difficulty finding reliable professionals** — no consistent way to verify who
   is trustworthy.
2. **Fraud and fake service providers** — unverified individuals posing as
   technicians.
3. **Lack of pricing transparency** — costs are often only revealed after a visit.
4. **No initial troubleshooting guidance** — users have no way to know whether their
   issue is even serious enough to need a professional.
5. **Unnecessary technician visits** — many simple issues (a dirty AC filter, an
   unbalanced washing machine, a tripped breaker) could be resolved at home in
   minutes, but existing platforms have no incentive to tell the user that.

---

## 3. Proposed Solution

Fixora is built around a three-role model — **Customer**, **Technician**, and
**Super Admin** — with a booking pipeline gated by an AI troubleshooting step:

```
Customer describes problem → AI asks guided questions → Outcome:
  • Resolved  → DIY suggestion shown, no booking needed
  • Unresolved → Cause explained, verified technicians shown with price range
→ Technician accepts/rejects → Job in progress → Completed → Rating & Review
```

Technicians only appear on the platform after **Super Admin approval**, addressing
the trust and verification problem directly. Every service has a defined price range
visible before booking, addressing the pricing-transparency problem.

---

## 4. System Architecture

Fixora follows a standard three-tier architecture:

- **Presentation tier** — React 18 single-page application (Vite build), styled with
  Tailwind CSS and animated with Framer Motion, communicating with the backend over a
  REST API via Axios.
- **Application tier** — FastAPI backend exposing versioned, role-guarded REST
  endpoints, organized into resource-scoped routers (auth, troubleshoot, services,
  technicians, bookings, admin, and a shared profile/reviews/complaints/notifications
  router).
- **Data tier** — PostgreSQL, accessed through SQLAlchemy ORM models with explicit
  foreign keys, enum-constrained status columns, and indexes on frequently filtered
  columns (status, role, category).

Authentication uses **JWT bearer tokens** issued at login/registration and validated
on every protected route via a FastAPI dependency (`get_current_user`); role
enforcement is handled by a `require_role(*roles)` dependency factory used across
routers.

---

## 5. The AI Troubleshooting Engine — Core Innovation

The engine (`backend/app/ai/troubleshoot_engine.py`) models each supported problem as
a decision tree: a starting question, where each answer either leads to another
question or terminates in an outcome (DIY fix or technician-required, each with a
cause, difficulty rating, and price range).

Six problem types are modeled in this MVP: fan not working, water leakage, AC not
cooling, switch sparking, washing machine noise, and refrigerator not cooling — each
covering the most common real-world root causes with genuinely useful troubleshooting
logic (e.g. distinguishing a simple capacitor issue on a fan from a wiring fault that
needs a professional).

**Design choice — rule-based, not LLM-based, for this version:** a deterministic
rule engine keeps behavior fully predictable and explainable for demo/grading
purposes and requires no external API dependency to run. The engine is deliberately
exposed through a narrow, stable interface (`get_first_question`, `get_next_step`) so
a future iteration can swap in an LLM-backed implementation — e.g., calling an
Anthropic Claude model with the accumulated question/answer trail as conversation
context — without any change to the API routes or frontend.

---

## 6. Database Design

The schema (see `docs/ER_DIAGRAM.md` and `database/schema.sql`) centers on nine
tables: `users`, `technicians`, `service_categories`, `services`,
`diagnosis_sessions`, `bookings`, `reviews`, `complaints`, and `notifications`.

Key normalization decisions:
- A single `users` table with a `role` enum unifies authentication across all three
  roles, while technician-specific fields live in a separate 1:1 `technicians` table
  — avoiding a wide, sparsely-populated `users` table.
- `diagnosis_sessions` is only loosely coupled to `bookings` (a nullable foreign key
  on the booking, not the other way around), reflecting that most diagnosis sessions
  are expected to *not* result in a booking at all.
- A unique constraint on `reviews.booking_id` enforces "one review per booking" at
  the database level rather than relying solely on application logic.

---

## 7. Booking Lifecycle & State Machine

Booking status transitions are validated server-side against an explicit state
machine (`VALID_TECH_TRANSITIONS` in `backend/app/routers/bookings.py`):

```
pending      → accepted | rejected
accepted     → in_progress | cancelled
in_progress  → completed
```

This prevents invalid transitions (e.g. a technician marking a `pending` booking as
`completed`) regardless of what the frontend sends, which is a common gap in
CRUD-style project implementations.

---

## 8. Role-by-Role Feature Summary

**Customer:** registration/login, forgot password, AI troubleshooting, service
booking (with optional technician selection), booking history with filters, booking
detail view, cancellation, ratings/reviews on completed jobs, complaint submission,
notifications, profile management.

**Technician:** registration with skills/experience/category/availability (starts
pending), booking request queue with accept/reject, active job status progression,
completed job history, reviews received with running average rating, profile view.

**Super Admin:** analytics dashboard (customer/technician counts, pending approvals,
booking counts by status, revenue, complaint counts) visualized with Chart.js;
technician approval queue; customer account activation/deactivation; category and
service management; platform-wide booking, review, and complaint oversight.

---

## 9. UI/UX Design Philosophy

The frontend deliberately avoids a "college project" template look. Design choices
drew inspiration from Urban Company, Airbnb, Linear, and Notion:
- A custom brand color system (not default Tailwind blue) with a dedicated dark
  "ink" palette for dark mode.
- Consistent card elevation, soft shadows, and rounded-xl corners throughout.
- Framer Motion micro-animations on page load and list rendering (staggered fade-ins)
  rather than static content.
- A single reusable `StatusBadge` component ensures consistent color semantics for
  every status value across all three dashboards.
- Full light/dark mode support via a `ThemeContext`, persisted to `localStorage`,
  toggle-able from the navbar on every page.

---

## 10. Technology Justification

| Choice | Why |
|---|---|
| FastAPI | Async-ready, automatic OpenAPI/Swagger docs, strong typing via Pydantic reduces validation bugs |
| PostgreSQL | Mature relational database with strong constraint/enum support, ideal for the normalized relational model Fixora needs |
| SQLAlchemy | Explicit, reviewable ORM mapping; avoids hidden magic while still saving boilerplate |
| React + Vite | Fast dev iteration, component reusability across three distinct dashboards |
| Tailwind CSS | Rapid, consistent styling without a heavy custom CSS layer; trivial dark-mode support via `dark:` variants |
| JWT + bcrypt | Stateless auth suited to a REST API; bcrypt is the industry-standard adaptive hash for password storage |

---

## 11. Limitations & Future Scope

- The AI engine is currently rule-based; a future version could integrate an LLM for
  open-ended natural-language problem descriptions rather than a fixed problem list.
- Real-time technician location and live tracking (Leaflet is included as a
  dependency but not yet wired to live GPS data) is a natural next feature.
- Push/SMS notifications are represented as in-app `Notification` records only;
  integrating an email/SMS provider is a straightforward extension of the existing
  `Notification` creation points.
- Payment processing is out of scope for this MVP; `final_price` exists on the
  booking model as a hook for a future payment-gateway integration.

---

## 12. Conclusion

Fixora demonstrates a complete, coherent full-stack implementation of an AI-first
home services platform: a clearly justified database design, a properly
role-guarded REST API, a state-machine-enforced booking lifecycle, and a polished,
responsive frontend across three distinct user roles. Its core differentiator — the
AI diagnosis step — is implemented as genuine, useful troubleshooting logic rather
than a cosmetic feature, and is architected to support a future LLM-backed upgrade
without disrupting the rest of the system.
