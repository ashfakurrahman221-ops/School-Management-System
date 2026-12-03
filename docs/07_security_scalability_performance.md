# 🔒 Security, Scalability & Performance Engineering

School ERP systems handle sensitive minor student records, national identification numbers, financial transactions, and high-concurrency spikes on examination result publication days.

---

## 1. Security Architecture & Threat Mitigation

### Authentication & Token Lifecycle
- **Stateless JWT**: Short-lived access tokens (15 minutes) paired with rolling refresh tokens (7 days).
- **Token Rotation & Blacklisting**: Refresh tokens are rotated on each exchange; old tokens are committed to the Redis blacklist to neutralize replay attacks.
- **Argon2 / PBKDF2 Password Hashing**: Passwords hashed using industry-standard work factors with dynamic salting.

### Multi-Tenant Isolation
- Enforced at both the Django ORM Manager level (`SchoolScopedManager`) and serializer validation. Cross-tenant data leaks are structurally prevented.
- Object-level permission checks (using `django-guardian` or custom DRF permission handlers) verify that a teacher cannot alter grades for unassigned sections.

### Data Protection & Compliance
- **Strict HTTPS / TLS 1.3**: HSTS enabled with secure cookies (`HttpOnly`, `SameSite=Lax`, `Secure`).
- **SQL Injection Prevention**: 100% parameterization through Django ORM; raw SQL strictly forbidden.
- **XSS Sanitization**: React escapes all output by default; rich text announcements sanitized with `DOMPurify` / `Bleach`.
- **Audit Logging (`audit_trail`)**: All financial voucher adjustments, marks modifications, and permission escalations are recorded in an append-only audit log with IP, User Agent, and timestamp.

---

## 2. Scalability Architecture: Peak Traffic Handling

### Peak Traffic Scenarios in Bangladesh Schools:
1. **10:00 AM Attendance SMS Dispatch**: 2,000+ students marked absent; bulk SMS sent to telecom gateways within minutes.
2. **Result Publication Day**: 5,000+ parents and students hammering the portal simultaneously to view terminal GPA.
3. **Monthly Fee Due Date**: High volume of concurrent bKash / Nagad webhook callbacks.

### Architectural Solution:
- **Asynchronous Task Offloading with Celery & Redis**:
  - Web requests returning 200 OK immediately while Celery workers handle SMS queueing, PDF generation, and webhook processing.
  - Dedicated Celery queues: `high_priority` (OTP, Absent SMS), `default` (General notices), `low_priority` (Monthly invoice batch generation).
- **Read-Heavy Result Caching**:
  - Published examination results and tabulation sheets are cached in Redis for 1 hour. Subsequent queries for report cards serve directly from Redis cache without hitting PostgreSQL.
- **Database Connection Pooling**:
  - PgBouncer or Django 5+ connection pooling to handle up to 500+ concurrent database connections cleanly.
- **CDN & Asset Offloading**:
  - Next.js static assets and student photos served via CDN / Nginx caching with immutable cache headers.

---

## 3. Bangladesh SMS Gateway Integration Architecture
- Supported Gateway Providers: **SSL Wireless**, **Greenweb**, **Banglalink / Grameenphone / Teletalk Direct Gateway**.
- Automatic fallback mechanism: If primary gateway responds with error or timeout, Celery worker retries against secondary gateway.
- Unicode UTF-8 enforcement to ensure Bengali characters (`বাংলা এসএমএস`) render without garbling on all feature phones and smartphones.
