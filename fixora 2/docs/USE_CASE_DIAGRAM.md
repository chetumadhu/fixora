# Use Case Diagram — Fixora

```mermaid
flowchart LR
    Customer((Customer))
    Technician((Technician))
    Admin((Super Admin))

    subgraph Fixora Platform
        UC1[Register / Login]
        UC2[Run AI Diagnosis]
        UC3[Book Technician]
        UC4[View Booking History]
        UC5[Cancel Booking]
        UC6[Rate & Review]
        UC7[Raise Complaint]
        UC8[Manage Profile]

        UC9[Register as Technician]
        UC10[Accept/Reject Booking Request]
        UC11[Update Job Status]
        UC12[View Earnings/Completed Jobs]
        UC13[View Reviews Received]

        UC14[Approve/Reject Technicians]
        UC15[Manage Customers]
        UC16[Manage Services/Categories]
        UC17[View Analytics Dashboard]
        UC18[Manage Complaints]
        UC19[Manage Reviews]
    end

    Customer --> UC1
    Customer --> UC2
    Customer --> UC3
    Customer --> UC4
    Customer --> UC5
    Customer --> UC6
    Customer --> UC7
    Customer --> UC8

    Technician --> UC1
    Technician --> UC9
    Technician --> UC10
    Technician --> UC11
    Technician --> UC12
    Technician --> UC13
    Technician --> UC8

    Admin --> UC1
    Admin --> UC14
    Admin --> UC15
    Admin --> UC16
    Admin --> UC17
    Admin --> UC18
    Admin --> UC19

    UC2 -.extends.-> UC3
```

## Actor / Action Matrix

| Action | Customer | Technician | Admin |
|---|:---:|:---:|:---:|
| Register / Login | ✅ | ✅ (pending approval) | ✅ (seeded) |
| Run AI Diagnosis | ✅ | — | — |
| Book a Technician | ✅ | — | — |
| Accept / Reject Booking | — | ✅ | — |
| Update Job Status | — | ✅ | — |
| Cancel Booking | ✅ | — | — |
| Rate & Review | ✅ | — | — |
| Raise Complaint | ✅ | — | — |
| View Own Bookings | ✅ | ✅ (assigned only) | ✅ (all) |
| Approve/Reject Technicians | — | — | ✅ |
| Manage Categories/Services | — | — | ✅ |
| View Analytics | — | — | ✅ |
| Manage Complaints | — | — | ✅ |
| Manage Reviews | — | — | ✅ |
