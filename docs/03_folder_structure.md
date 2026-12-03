# 📁 Clean Architecture Directory Structure

The repository is organized into a production-ready multi-tier codebase separating the Next.js frontend, Django REST API backend, docker configurations, and documentation.

```text
school-management-system/
├── .github/                       # CI/CD Workflows (Lint, Test, Docker Build)
│   └── workflows/
│       ├── frontend-ci.yml
│       └── backend-ci.yml
├── docs/                          # Architecture & Planning Documentation
│   ├── 01_system_architecture.md
│   ├── 02_database_schema.md
│   ├── 03_folder_structure.md
│   ├── 04_roles_and_permissions.md
│   ├── 05_api_specification.md
│   ├── 06_frontend_routing_and_ux.md
│   ├── 07_security_scalability_performance.md
│   └── 08_development_roadmap.md
│
├── backend/                       # Python / Django REST API Service
│   ├── manage.py
│   ├── requirements/
│   │   ├── base.txt
│   │   ├── local.txt
│   │   └── production.txt
│   ├── Dockerfile
│   ├── core/                      # Main Project Configuration
│   │   ├── __init__.py
│   │   ├── celery.py              # Celery app initialization
│   │   ├── asgi.py
│   │   ├── wsgi.py
│   │   ├── settings/
│   │   │   ├── base.py
│   │   │   ├── development.py
│   │   │   └── production.py
│   │   └── urls.py                # Global API router & Swagger documentation
│   ├── apps/                      # Domain Modules
│   │   ├── authentication/        # User accounts, JWT, permissions
│   │   ├── schools/               # Tenant / School profiles, EIIN, Boards
│   │   ├── academics/             # Grades 1-10, Sections, NCTB Subjects
│   │   ├── students/              # Profiles, enrollments, guardian mapping
│   │   ├── admissions/            # Online admission portal & screening
│   │   ├── staff/                 # Teachers, designations, employee payroll
│   │   ├── attendance/            # Daily roll call, RFID/biometrics, auto-SMS
│   │   ├── exams/                 # Terms, CQ/MCQ marks, GPA 5.0 calculators
│   │   ├── cards/                 # Admit Card & Digital ID Card generator logic
│   │   ├── finance/               # Fee heads, invoices, MFS receipts (bKash/Nagad)
│   │   ├── accounting/            # Vouchers, ledger, balance sheet
│   │   ├── routine/               # Class timetable & period allocation
│   │   ├── library/               # Books catalog, issue/return, fines
│   │   ├── transport/             # Bus routes, stops, vehicle tracking
│   │   ├── leaves/                # Online leave applications & approvals
│   │   ├── notifications/         # Bengali Unicode SMS gateway & circulars
│   │   ├── lms/                   # Homework, assignments & study materials
│   │   └── ai_assistant/          # LLM integrations (Lesson plan, study buddy)
│   └── common/                    # Shared utilities, base models, pagination
│       ├── models.py              # TimeStampedModel, SoftDeleteModel
│       ├── permissions.py         # IsSchoolAdmin, IsTeacher, IsStudent, etc.
│       ├── pagination.py          # Standardized cursor & page-number pagination
│       └── sms_gateway.py         # BD SMS provider integration (SSL Wireless / Greenweb)
│
├── frontend/                      # Next.js App Router (TypeScript + Tailwind)
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.mjs
│   ├── tailwind.config.ts
│   ├── postcss.config.mjs
│   ├── components.json            # Shadcn UI configuration
│   ├── Dockerfile
│   ├── public/
│   │   ├── logos/
│   │   └── fonts/                 # Kalpurush / SolaimanLipi (Bangla Webfonts)
│   └── src/
│       ├── app/                   # Next.js App Router Hierarchy
│       │   ├── (public)/          # Public Portal (Landing, Admission, Verify Result)
│       │   │   ├── page.tsx       # Landing page & school overview
│       │   │   ├── admission/     # Online admission application form
│       │   │   ├── results/       # Public student result search by roll/reg
│       │   │   └── login/         # Unified Role Login (JWT)
│       │   ├── (dashboard)/       # Authenticated Unified Portal
│       │   │   ├── layout.tsx     # Master Dashboard Shell (Sidebar, Navbar, Theme, Lang)
│       │   │   ├── admin/         # Super Admin & School Admin Views
│       │   │   ├── teacher/       # Attendance, Gradebook, Routine, Homework
│       │   │   ├── student/       # My Grades, Admit Card, ID Card, Fees, Routine
│       │   │   ├── parent/        # Child Progress, Fee Payments, Leave Requests
│       │   │   ├── accountant/    # Fee collection, Vouchers, Ledger, Reports
│       │   │   └── librarian/     # Book Catalog, Issue/Return Desk
│       │   └── api/auth/          # NextAuth / Token refresh handlers
│       ├── components/
│       │   ├── ui/                # Shadcn UI primitives (button, dialog, select, etc.)
│       │   ├── layout/            # Navbar, Sidebar, Breadcrumb, LanguageSwitcher
│       │   ├── printable/         # AdmitCardPrint, StudentIdCardPrint, FeeVoucherPrint
│       │   ├── shared/            # NoticeBoard, RoutineGrid, AttendanceCalendar
│       │   └── forms/             # Reusable Zod + React Hook Form components
│       ├── lib/                   # API clients, axios interceptors, date formatters
│       ├── hooks/                 # Custom React hooks (useAuth, useLanguage, useDebounce)
│       ├── types/                 # TypeScript interfaces mirroring API schemas
│       └── stores/                # Zustand client state (Active School, Session, Language)
│
├── docker/                        # Deployment & Orchestration
│   ├── docker-compose.yml         # Full local development stack
│   ├── docker-compose.prod.yml    # Production multi-container orchestrator
│   └── nginx/
│       └── default.conf           # Reverse proxy, SSL, gzip, static routing
└── Makefile                       # Developer shortcuts (make dev, make migrate, make test)
```
