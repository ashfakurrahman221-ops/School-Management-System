# 🏗️ System Architecture Blueprint: Bangladesh School ERP (EduManage BD)

## 1. High-Level Architectural Pattern
The system follows a modern **Decoupled Client-Server Architecture (Headless)**:
- **Presentation Layer**: Next.js 14+ (React 18/19, TypeScript) utilizing the App Router with Server-Side Rendering (SSR) for public portals (Admissions, Notices, Result search) and Client-Side Hydration (SPA) with Shadcn UI & Tailwind CSS for interactive role dashboards.
- **Application & API Layer**: Python 3.11+ / Django 5+ with Django REST Framework (DRF), SimpleJWT for stateless token authentication, and modular Django apps per domain.
- **Asynchronous Task & Event Pipeline**: Celery worker cluster powered by Redis 7+ broker for background jobs (Bulk Bengali Unicode SMS dispatch via BD telcos/gateways, Automated monthly fee invoice generation, Heavy PDF generation for Board Tabulation sheets and Admit cards, Daily automated absence SMS dispatch).
- **Caching Layer**: Redis for session caching, permissions cache, timetable caches, and API rate-limiting.
- **Persistence Layer**: PostgreSQL 16+ relational database optimized with B-Tree indexes, composite keys, and JSONB fields for dynamic evaluation rubrics.
- **Containerization & Orchestration**: Multi-container Docker Compose with Nginx reverse proxy, SSL termination, and static/media volume management.

```mermaid
graph TD
    Client["Client Browsers & Mobile Viewports"] -->|HTTPS / WSS| Nginx["Nginx Reverse Proxy & SSL Termination"]
    
    subgraph Frontend ["Next.js Presentation Tier"]
        Nginx -->|Proxy :3000| NextJS["Next.js App Router (SSR + Client SPA)"]
        NextJS --> Tanstack["TanStack Query (React Query) + Axios"]
    end

    subgraph Backend ["Django REST Framework API Tier"]
        Nginx -->|Proxy /api/ -> :8000| Gunicorn["Gunicorn WSGI Server"]
        Gunicorn --> Django["Django REST Framework Core"]
        Django --> JWT["SimpleJWT Auth Middleware"]
        Django --> RBAC["Role-Based Access Control (RBAC)"]
        Django --> Domains["Domain Modules (Academics, Finance, Exams, HR)"]
    end

    subgraph AsyncPipeline ["Asynchronous Processing"]
        Django -->|Task Enqueue| RedisBroker["Redis 7 (Broker & Result Backend)"]
        RedisBroker --> CeleryWorker["Celery Worker Pool (SMS, PDF, Invoices)"]
        RedisBroker --> CeleryBeat["Celery Beat (Scheduled Crons)"]
        CeleryWorker --> SMSGateway["BD SMS Gateways (SSL Wireless / Greenweb)"]
        CeleryWorker --> S3Storage["Media / Document Storage (PDFs, Images)"]
    end

    subgraph DataTier ["Data Storage Tier"]
        Django -->|Query / ORM| Postgres[(PostgreSQL 16 Primary DB)]
        Django -->|Cache / Rate-Limit| RedisCache[(Redis 7 Cache)]
    end
```

---

## 2. Multi-Tenant vs Single-School Support
- **Architecture**: Schema-isolated or Tenant-Key segregated architecture supporting single-school on-premise installation (e.g. government/private high school) or multi-branch educational consortiums (e.g., branches in Dhanmondi, Mirpur, Uttara).
- Every business model query automatically filters by `school_id` / tenant context enforced at the DRF BaseViewSet and BaseManager level.

---

## 3. Technology Stack Breakdown & Rationale

| Layer | Technology | Version | Rationale for BD School ERP |
|---|---|---|---|
| **Frontend Framework** | Next.js (App Router) | 14.x / 15.x | Instant SSR for public admission portal & fast client navigation for dashboard |
| **Language** | TypeScript | 5.x | Strict type safety across complex academic data (GPA calculation, marks, fees) |
| **UI Components** | Shadcn UI & Radix | Latest | Accessible, headless, beautifully styled with Tailwind; custom printable cards |
| **Icons & Visuals** | Lucide Icons + Recharts | Latest | Lightweight vector icons; responsive SVG charts for fee collection & attendance |
| **Forms & Validation** | React Hook Form + Zod | Latest | High performance form state with zero unnecessary re-renders; identical Zod & Django validation |
| **Backend Framework** | Django + DRF | 5.x | Battle-tested ORM, rock-solid security defaults, built-in admin, clean migrations |
| **Auth** | djangorestframework-simplejwt | 5.3+ | Sliding token / Access-Refresh token lifecycle with blacklisting |
| **Database** | PostgreSQL | 16+ | ACID compliance for financial accounting; rich indexing, JSONB for NCTB syllabus rubrics |
| **Queue / Cache** | Celery + Redis | 5.x / 7.x | Zero bottleneck when sending 2,000+ SMS notifications simultaneously at 10:00 AM |
| **API Documentation**| drf-spectacular (OpenAPI 3) | 0.27+ | Interactive Swagger UI for frontend-backend contract synchrony |
