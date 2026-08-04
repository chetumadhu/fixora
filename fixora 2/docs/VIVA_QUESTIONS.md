# Viva / Project Defense Questions — Fixora

### General

**Q1. What problem does Fixora solve, and how is it different from existing home
service apps?**
Existing platforms route every reported problem straight to a paid technician visit.
Fixora inserts an AI-assisted diagnostic step first, so simple problems get a free
DIY fix and only genuinely unresolved problems are booked — improving trust,
transparency, and cost for the user.

**Q2. Why three roles specifically — Customer, Technician, Admin?**
This mirrors the real-world actors in a service marketplace: someone who needs work
done, someone who does the work, and a platform operator who must verify
technicians and moderate quality. Each role has a genuinely distinct set of
permissions enforced server-side, not just hidden UI.

**Q3. Walk me through the booking lifecycle.**
A customer creates a `pending` booking (optionally tied to a diagnosis session and/or
a chosen technician). The assigned technician can `accept` or `reject` it. An
accepted booking moves to `in_progress`, then `completed`. A customer can `cancel`
at any point before completion. Each transition is validated against an explicit
state machine server-side, not left to the frontend to enforce.

---

### Architecture & Backend

**Q4. Why FastAPI over Django or Flask?**
FastAPI gives async support out of the box, automatic OpenAPI/Swagger documentation
generation, and tight integration with Pydantic for request/response validation —
which reduces a whole category of bugs versus manually validating request bodies.

**Q5. How is authentication implemented?**
Passwords are hashed with bcrypt (via passlib) before storage — never stored in
plaintext. On login, a JWT is issued containing the user's ID and role, signed with
a server-side secret key. Protected endpoints use a `get_current_user` FastAPI
dependency that decodes and validates the token on every request; a
`require_role(*roles)` dependency factory layers role-based authorization on top.

**Q6. How do you prevent a technician from updating someone else's booking?**
The `update_booking_status` endpoint looks up the technician profile tied to the
*currently authenticated* user, then queries for a booking that matches both the
booking ID **and** that technician ID. If no such booking exists, it 404s — a
technician can never even discover the existence of a booking that isn't theirs
through this endpoint.

**Q7. Why is `diagnosis_sessions` only loosely linked to `bookings`?**
Because most diagnosis sessions are expected to end in a DIY resolution and never
become a booking. Making the foreign key live on `bookings` (nullable) rather than
requiring every diagnosis to eventually reference a booking reflects that reality
in the schema itself.

**Q8. How would you swap the rule-based AI engine for a real LLM later?**
The engine is exposed through exactly two functions —
`get_first_question(problem_key)` and `get_next_step(problem_key, question_id,
answer)`. Both the router and the frontend only depend on that interface's shape
(question text + options, or a structured outcome). An LLM-backed implementation
could replace the internals of those two functions — e.g., building a prompt from
the accumulated Q&A trail — without any other file needing to change.

---

### Database

**Q9. Why UUIDs instead of auto-incrementing integers for most primary keys?**
UUIDs avoid exposing sequential, guessable identifiers for user-facing resources
(bookings, users, technicians) — you can't enumerate all bookings by incrementing an
ID in the URL. `service_categories` and `services` use integer IDs since they're
low-cardinality, admin-managed reference data with no such concern.

**Q10. How is "one review per booking" enforced?**
Via a UNIQUE constraint on `reviews.booking_id` at the database level (see
`schema.sql`), in addition to the application-level check in the reviews router.
Even if application logic had a bug, the database itself would reject a duplicate.

**Q11. What indexes did you add, and why?**
Indexes on `users.email` (login lookups), `users.role`, `technicians.status` and
`technicians.category_id` (public listing filters), and `bookings.customer_id` /
`bookings.technician_id` / `bookings.status` (the most frequent filter patterns
across the three dashboards).

---

### Frontend

**Q12. How does the frontend know which dashboard to route a user to after login?**
The JWT payload includes the user's `role`; the login response also returns it
directly. `AuthContext` stores `{name, role, user_id}` in `localStorage`, and both
the navbar's "Dashboard" link and post-login navigation branch on `user.role`.

**Q13. How is dark mode implemented?**
Tailwind's `class`-based dark mode strategy: `ThemeContext` toggles a `dark` class
on the `<html>` root element and persists the preference to `localStorage`. Every
component uses Tailwind's `dark:` variant classes rather than a separate stylesheet.

**Q14. How are protected routes handled?**
A `ProtectedRoute` component wraps role-specific routes; it checks `AuthContext` for
a logged-in user and, optionally, a required role, redirecting to `/login` or to
the appropriate dashboard if the role doesn't match.

---

### Security & Robustness

**Q15. What happens if a technician's account is rejected — can they still log in?**
No. The login endpoint explicitly checks the technician's approval status and
returns a 403 with a clear message if it isn't `approved`, even though their user
credentials are otherwise valid.

**Q16. How do you prevent a customer from reviewing a booking that isn't completed
yet, or reviewing the same booking twice?**
The reviews endpoint checks the booking's status is `completed` and that
`booking.review` doesn't already exist before inserting — backed by the database's
unique constraint as a second line of defense.

**Q17. What would you add before taking this to real production?**
Alembic migrations instead of `create_all()`, real email/SMS delivery for password
resets and notifications instead of the demo in-memory code store, file storage
(e.g. S3) for ID/avatar uploads, stricter production CORS rules, and automated test
coverage (pytest + React Testing Library).
