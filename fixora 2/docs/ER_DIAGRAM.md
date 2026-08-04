# Entity-Relationship Diagram — Fixora

The diagram below is written in Mermaid syntax. It renders automatically on GitHub,
GitLab, and most modern Markdown viewers, or can be pasted into
[mermaid.live](https://mermaid.live) to export as an image for a report/PPT.

```mermaid
erDiagram
    USERS ||--o| TECHNICIANS : "has profile"
    USERS ||--o{ BOOKINGS : "places (as customer)"
    USERS ||--o{ COMPLAINTS : "raises"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ REVIEWS : "writes (as customer)"
    USERS ||--o{ DIAGNOSIS_SESSIONS : "starts (optional)"

    TECHNICIANS ||--o{ BOOKINGS : "is assigned"
    TECHNICIANS ||--o{ REVIEWS : "receives"
    TECHNICIANS }o--|| SERVICE_CATEGORIES : "specializes in"

    SERVICE_CATEGORIES ||--o{ SERVICES : "contains"
    SERVICE_CATEGORIES ||--o{ DIAGNOSIS_SESSIONS : "suggested category"

    SERVICES ||--o{ BOOKINGS : "booked as"

    BOOKINGS ||--o| REVIEWS : "reviewed by"
    BOOKINGS ||--o| DIAGNOSIS_SESSIONS : "originates from"
    BOOKINGS ||--o{ COMPLAINTS : "may relate to"

    USERS {
        uuid id PK
        string name
        string email UK
        string phone
        string password_hash
        enum role
        string address
        boolean is_active
        datetime created_at
    }

    TECHNICIANS {
        uuid id PK
        uuid user_id FK
        int experience_years
        string skills
        int category_id FK
        enum status
        float rating_avg
        int rating_count
        string availability
    }

    SERVICE_CATEGORIES {
        int id PK
        string name UK
        string icon
        string description
        float base_price_min
        float base_price_max
        boolean is_active
    }

    SERVICES {
        int id PK
        int category_id FK
        string name
        text description
        float price_min
        float price_max
        boolean is_active
    }

    DIAGNOSIS_SESSIONS {
        uuid id PK
        uuid customer_id FK
        string problem_key
        text answers
        boolean resolved
        int suggested_category_id FK
        float estimated_price_min
        float estimated_price_max
        string difficulty
        datetime created_at
    }

    BOOKINGS {
        uuid id PK
        uuid customer_id FK
        uuid technician_id FK
        int service_id FK
        text problem_description
        uuid diagnosis_session_id FK
        string address
        datetime scheduled_time
        enum status
        float estimated_price_min
        float estimated_price_max
        float final_price
        datetime created_at
        datetime updated_at
    }

    REVIEWS {
        uuid id PK
        uuid booking_id FK, UK
        uuid customer_id FK
        uuid technician_id FK
        int rating
        text comment
        datetime created_at
    }

    COMPLAINTS {
        uuid id PK
        uuid customer_id FK
        uuid booking_id FK
        string subject
        text description
        enum status
        datetime created_at
    }

    NOTIFICATIONS {
        uuid id PK
        uuid user_id FK
        string title
        string message
        boolean is_read
        datetime created_at
    }
```

## Key Design Notes

- **Single `users` table with a `role` enum** (customer / technician / admin) keeps
  authentication unified, while a separate `technicians` table (1:1 with `users`)
  holds role-specific fields — avoiding sparse nullable columns on the base user row.
- **`reviews.booking_id` is unique**, enforcing exactly one review per booking at the
  database level, not just in application logic.
- **`diagnosis_sessions` is decoupled from `bookings`** (nullable FK) — a diagnosis
  can end in a DIY resolution and never produce a booking at all, which is the
  platform's core USP.
- All primary keys except `service_categories.id` and `services.id` use UUIDs to
  avoid exposing sequential, guessable IDs for user-facing entities.
