# Data Flow Diagrams — Fixora

## Level 0 (Context Diagram)

```mermaid
flowchart LR
    Customer([Customer])
    Technician([Technician])
    Admin([Super Admin])
    System[["Fixora Platform"]]

    Customer -- problem description, booking requests, reviews --> System
    System -- diagnosis results, booking status, notifications --> Customer

    Technician -- accept/reject, job status updates --> System
    System -- booking requests, notifications --> Technician

    Admin -- approvals, moderation actions --> System
    System -- analytics, pending approvals --> Admin
```

## Level 1 (Major Processes)

```mermaid
flowchart TD
    C([Customer])
    T([Technician])
    A([Admin])

    P1[1.0 Manage Authentication]
    P2[2.0 Run AI Diagnosis]
    P3[3.0 Manage Bookings]
    P4[4.0 Manage Reviews & Complaints]
    P5[5.0 Manage Technician Approval]
    P6[6.0 Admin Analytics & Moderation]

    D1[(Users DB)]
    D2[(Diagnosis Sessions DB)]
    D3[(Bookings DB)]
    D4[(Reviews / Complaints DB)]
    D5[(Services / Categories DB)]

    C --> P1 --> D1
    C --> P2 --> D2
    D2 -- suggested category/price --> P3
    C --> P3
    T --> P3
    P3 --> D3
    D3 --> P4
    C --> P4
    P4 --> D4

    T --> P1
    P1 --> D1
    P5 -- approves/rejects --> D1
    A --> P5

    A --> P6
    D1 --> P6
    D3 --> P6
    D4 --> P6
    D5 --> P6
```

## Diagnosis-to-Booking Data Flow (detailed)

```mermaid
sequenceDiagram
    participant U as Customer (Browser)
    participant API as Fixora API
    participant Engine as Troubleshoot Engine
    participant DB as PostgreSQL

    U->>API: POST /api/troubleshoot/start {problem_key}
    API->>Engine: get_first_question(problem_key)
    Engine-->>API: first question + options
    API->>DB: INSERT diagnosis_sessions
    API-->>U: question_id, question_text, options

    loop Until outcome reached
        U->>API: POST /api/troubleshoot/answer {session_id, question_id, answer}
        API->>Engine: get_next_step(...)
        Engine-->>API: next question OR outcome
        API->>DB: UPDATE diagnosis_sessions (answers trail)
        API-->>U: next question OR result
    end

    alt Issue resolved (DIY)
        API-->>U: cause, DIY suggestion, difficulty — no booking needed
    else Issue unresolved
        API-->>U: cause, recommendation, price range, suggested_category_id
        U->>API: POST /api/bookings {diagnosis_session_id, service_id, ...}
        API->>DB: INSERT bookings (linked to diagnosis_session_id)
        API-->>U: booking confirmation
    end
```
