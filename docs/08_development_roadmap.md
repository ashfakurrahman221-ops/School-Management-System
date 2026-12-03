# 🗺️ Implementation Roadmap & Milestones

The project is structured into **8 sequential execution phases** to ensure modular, test-driven, production-ready delivery.

---

## Phase Breakdown

### Phase 1: Environment Setup & Infrastructure Baseline
- Initialize Git repository with branch protection guidelines.
- Docker Compose multi-container setup (Django, PostgreSQL 16, Redis 7, Celery Worker, Next.js).
- Backend boilerplate setup with Django 5, DRF, SimpleJWT, Celery, and drf-spectacular (Swagger).
- Frontend boilerplate with Next.js 14+ (App Router), TypeScript, Tailwind CSS, and Shadcn UI.
- Establish shared ESLint, Prettier, and Black formatting configs.

### Phase 2: Core Domain Models & Multi-Tenant IAM
- Implement PostgreSQL database schema with Django ORM migrations:
  - Users, Roles, School profile, Academic Year, Classes (1 to 10), Sections (Shifts), NCTB Subjects.
- Implement JWT authentication endpoints (Login, Refresh, Me).
- Implement RBAC permission classes (`IsSchoolAdmin`, `IsTeacher`, `IsStudent`, `IsParent`, `IsAccountant`, `IsLibrarian`).
- Seed realistic Bangladeshi demonstration database with Dhaka Model School profile, teachers, and students.

### Phase 3: Student Management & Online Admission Portal
- Student CRUD, student roster with filters (Class, Shift, Section, Roll No).
- Guardian mapping and contact management.
- Public online admission form (multi-step with photo and document uploads).
- Admin admission screening and 1-click student enrollment.

### Phase 4: Daily Attendance & Biometric Integration
- Interactive Roll Call sheet with 1-click "Mark All Present", Absent, Late, Excused.
- Biometric / RFID webhook integration and automated attendance syncing.
- Celery background worker setup for automated Absent SMS alerts to guardians in Bengali Unicode.

### Phase 5: Examinations, Grading & Result Tabulation (GPA 5.0)
- Examination term setup (1st Term, Half-Yearly, Annual, SSC Pre-Test).
- Exam routine scheduler.
- Gradebook marks entry (Creative CQ + MCQ + Practical marks).
- Automatic GPA 5.0 scale computation based on Bangladesh Education Board rules.
- Printable official Progress Report Card (A4) and Class Tabulation Sheet.

### Phase 6: Document Generators & Identity Systems
- **Admit Card Generator**: Printable Board-style exam admit card with exam dates, subjects, hall rules, student photo, and headmaster signature.
- **Digital Student ID Card Generator**: Dual-sided CR80 printable card with blood group, QR code verification, and barcode.

### Phase 7: Fees, Accounting & Payment Gateway Integration
- Fee heads configuration (Monthly Tuition, Admission, Session, Exam, Sports).
- Automated monthly invoice generator via Celery batch tasks.
- Accountant fee collection desk with dual-copy printable money receipt (Student Copy & Office Copy).
- Integration mock/sandbox for bKash, Nagad, and Rocket MFS gateways.
- Expense vouchers, cashbook, and financial collection analytics.

### Phase 8: Supporting Modules & Polish
- Routine / Timetable grid across Monday-Friday periods.
- Library catalog management with book issue/return tracking.
- Leave application and approval portal.
- Guardian SMS Portal with pre-built Bengali templates and live delivery logs.
- AI Educational Assistant integration (Study buddy & lesson planner).
- Bilingual language toggle (বাংলা / English).
- Full end-to-end testing, security audit, and deployment readiness review.

---

## Module Dependency Graph

```mermaid
graph TD
    P1[Phase 1: Docker & Env Setup] --> P2[Phase 2: IAM & Academic Core]
    P2 --> P3[Phase 3: Student Management & Admission]
    P2 --> P4[Phase 4: Attendance & SMS Alerts]
    P3 --> P5[Phase 5: Exams & Grading GPA 5.0]
    P3 --> P6[Phase 6: Admit & ID Card Generators]
    P3 --> P7[Phase 7: Fees & MFS Accounting]
    P2 --> P8[Phase 8: Supporting Modules - Routine, Library, Leaves, AI]
    P4 --> P8
    P5 --> P8
    P7 --> P8
```
