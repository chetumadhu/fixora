# Software Requirements Specification (SRS)
## Fixora — AI-Assisted Smart Home Service Platform

### 1. Introduction

#### 1.1 Purpose
This document specifies the functional and non-functional requirements for Fixora, a
web-based platform that connects homeowners with verified home-service technicians,
differentiated by an AI-first troubleshooting step that resolves simple problems
without requiring a paid visit.

#### 1.2 Scope
Fixora supports three user roles — Customer, Technician, and Super Admin — across a
React frontend and a FastAPI backend, backed by PostgreSQL. The system covers
registration/authentication, AI-guided diagnosis, service booking and lifecycle
management, ratings/reviews, complaints, and admin oversight.

#### 1.3 Intended Audience
Developers, project evaluators, and stakeholders assessing the system design,
implementation, and completeness of Fixora as a final-year / MVP-grade product.

#### 1.4 Definitions
- **Diagnosis session** — a single run through the AI troubleshooting question tree.
- **Booking** — a service request created by a customer, optionally linked to a
  diagnosis session, and assigned to a technician.
- **Verified technician** — a technician whose registration has been approved by
  the Super Admin.

---

### 2. Overall Description

#### 2.1 Product Perspective
Fixora is a standalone full-stack web application (not integrated with any legacy
system). It follows a client-server architecture: a single-page React application
consumes a REST API served by FastAPI, which persists data in PostgreSQL.

#### 2.2 Product Functions (Summary)
- Account registration and authentication for customers and technicians
- Admin approval workflow for technician accounts
- AI-guided troubleshooting with DIY resolution or technician recommendation
- Service catalog browsing by category
- Booking creation, technician selection, and full lifecycle status tracking
- Ratings and reviews on completed bookings
- Complaint submission and admin resolution tracking
- Admin analytics dashboard (customers, technicians, bookings, revenue, complaints)

#### 2.3 User Classes
| Role | Description |
|---|---|
| Customer | Registers, runs AI diagnosis, books technicians, manages bookings, leaves reviews |
| Technician | Registers (pending admin approval), manages booking requests and job status |
| Super Admin | Approves technicians, manages all platform entities, views analytics |

#### 2.4 Operating Environment
- Backend: Python 3.10+, FastAPI, Uvicorn, PostgreSQL 14+
- Frontend: Node.js 18+, modern evergreen browsers (Chrome, Firefox, Edge, Safari)
- Deployment target: any standard Linux server or containerized environment

#### 2.5 Constraints
- The AI troubleshooting engine is rule-based in this version (no external LLM call),
  by design, to keep the system self-contained and deterministic for grading/demo
  purposes. It is structured to allow an LLM backend to be substituted later.
- Government ID upload during technician registration is a demo placeholder (no file
  is required to complete registration in this version).

---

### 3. Functional Requirements

#### FR-1 Authentication
- FR-1.1 A visitor can register as a Customer with name, email, phone, password, address.
- FR-1.2 A visitor can register as a Technician with the above plus experience,
  skills, category, and availability. The account starts in `pending` status.
- FR-1.3 A user can log in with email and password; the system returns a JWT.
- FR-1.4 A technician account in `pending` or `rejected` status cannot log in.
- FR-1.5 A user can request a password-reset code and reset their password.

#### FR-2 AI Troubleshooting
- FR-2.1 Any visitor (logged in or not) can start a diagnosis session by selecting a
  problem type.
- FR-2.2 The system presents guided multiple-choice questions based on prior answers.
- FR-2.3 Each session terminates in an outcome: resolved (DIY suggestion) or
  unresolved (technician required), with a cause, difficulty rating, and price range.
- FR-2.4 An unresolved session can be carried into the booking flow to prefill
  category and estimated price.

#### FR-3 Service Catalog
- FR-3.1 The system exposes a list of service categories and services within them.
- FR-3.2 Admin can create categories and services.

#### FR-4 Booking Management
- FR-4.1 A customer can create a booking for a service, optionally selecting a
  specific approved technician or leaving it to auto-assignment.
- FR-4.2 A customer can view their booking history, filter by status, and view
  booking details.
- FR-4.3 A customer can cancel a booking that is not yet completed or cancelled.
- FR-4.4 A technician can accept or reject a pending booking assigned to them.
- FR-4.5 A technician can progress an accepted booking to in-progress, then completed.
- FR-4.6 Status transitions are validated server-side against a defined state machine.

#### FR-5 Reviews & Complaints
- FR-5.1 A customer can leave exactly one rating (1–5) and comment per completed
  booking.
- FR-5.2 A technician's average rating updates automatically on each new review.
- FR-5.3 A customer can raise a complaint, optionally tied to a booking.
- FR-5.4 Admin can update complaint status (open → in_review → resolved).

#### FR-6 Admin
- FR-6.1 Admin can view platform-wide analytics: customer/technician counts,
  pending approvals, booking counts by status, revenue, complaint counts.
- FR-6.2 Admin can approve or reject pending technician applications.
- FR-6.3 Admin can activate/deactivate customer accounts.
- FR-6.4 Admin can view all bookings, reviews, and complaints platform-wide.

---

### 4. Non-Functional Requirements

| Category | Requirement |
|---|---|
| Security | Passwords hashed with bcrypt; JWT-based session auth; role-based route guards on every protected endpoint |
| Usability | Responsive design (mobile, tablet, desktop); light and dark mode |
| Performance | Indexed foreign keys and status columns for fast filtering on bookings/technicians |
| Maintainability | Clear MVC-style separation (models / schemas / routers); reusable React components |
| Portability | Environment-variable-driven configuration for both frontend and backend |
| Data Integrity | Foreign-key constraints, enum-constrained status fields, unique constraint on one-review-per-booking |

---

### 5. External Interface Requirements

- **REST API** — JSON over HTTPS (HTTP in local dev), documented in
  `docs/API_DOCUMENTATION.md` and importable via `postman/Fixora.postman_collection.json`.
- **Swagger/OpenAPI** — auto-generated and served at `/docs` by FastAPI.
