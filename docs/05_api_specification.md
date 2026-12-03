# 🔌 REST API Specification: DRF & OpenAPI 3.0

Base URL: `/api/v1/`
All endpoints (except public auth and public admissions) require header: `Authorization: Bearer <JWT_ACCESS_TOKEN>`.

---

## 1. Authentication & Account Management (`/api/v1/auth/`)
- `POST /auth/login/` -> Authenticate with Email/Phone + Password, returns `{ access, refresh, user: { id, name, role, school_id } }`
- `POST /auth/refresh/` -> Refresh expired access token using refresh token
- `POST /auth/logout/` -> Blacklist refresh token
- `GET /auth/me/` -> Current authenticated user details and permissions
- `PUT /auth/change-password/` -> Update account credentials

---

## 2. Academics & Classes (`/api/v1/academics/`)
- `GET, POST /academics/years/` -> Academic years (e.g. 2026-2027)
- `GET, POST /academics/classes/` -> Grades 1 to 10
- `GET, POST /academics/sections/` -> Sections (Padma, Meghna, Shapla, Golap) with Shift & Medium
- `GET, POST /academics/subjects/` -> NCTB Subjects (Bangla, Math, Physics, etc.) with CQ/MCQ breakdown
- `GET /academics/sections/{id}/students/` -> Roster of enrolled students in section

---

## 3. Student Management & Admissions (`/api/v1/students/`, `/api/v1/admissions/`)
- `GET, POST /students/` -> Student directory (search, filter by class/shift/roll)
- `GET, PUT, DELETE /students/{id}/` -> Student profile details, guardian info, enrollment history
- `POST /admissions/apply/` -> **Public endpoint** for online student admission application
- `GET, PUT /admissions/applications/` -> Admin review, interview scheduling, accept/reject
- `POST /admissions/applications/{id}/enroll/` -> Convert accepted applicant to active student

---

## 4. Attendance Management (`/api/v1/attendance/`)
- `GET /attendance/sheet/` -> Query daily attendance by `section_id` & `date`
- `POST /attendance/batch-mark/` -> Batch mark roll call (`student_id`, `status: PRESENT|ABSENT|LATE|EXCUSED`, `remarks`)
- `POST /attendance/biometric-sync/` -> Webhook for biometric RFID / fingerprint sync
- `GET /attendance/student/{id}/summary/` -> Monthly attendance percentage, days present/absent
- `POST /attendance/trigger-absent-sms/` -> Trigger background Celery job to dispatch SMS to guardians of absent students

---

## 5. Examinations & Grading (`/api/v1/exams/`)
- `GET, POST /exams/terms/` -> Half-Yearly, Annual, Pre-Test, Model Test terms
- `GET, POST /exams/schedules/` -> Exam routine and date sheet
- `GET /exams/marks-sheet/` -> Retrieve marks sheet by `term_id`, `section_id`, `subject_id`
- `POST /exams/submit-marks/` -> Teacher bulk submission of CQ, MCQ, and Practical marks
- `GET /exams/tabulation-sheet/` -> Full class tabulation sheet with individual subject marks & overall GPA
- `GET /exams/report-card/{student_id}/` -> Printable official Progress Report Card (GPA 5.0 scale)
- `POST /exams/publish-results/{term_id}/` -> Publish results for student/parent view

---

## 6. Document & Card Generators (`/api/v1/cards/`)
- `GET /cards/admit-card/{student_id}/` -> Generates official exam Admit Card with exam schedule & rules
- `GET /cards/admit-cards-bulk/` -> Bulk printable Admit Cards for entire class section
- `GET /cards/id-card/{student_id}/` -> Generates dual-sided Digital Student ID card with QR code & Barcode
- `GET /cards/id-cards-bulk/` -> Bulk printable Student ID cards for batch printing

---

## 7. Fees & Accounting (`/api/v1/finance/`)
- `GET, POST /finance/fee-heads/` -> Setup Tuition, Admission, Session, Exam fees
- `GET, POST /finance/invoices/` -> List and filter student fee invoices
- `POST /finance/invoices/generate-monthly/` -> Bulk Celery task generating monthly tuition invoices for entire school
- `POST /finance/payments/record/` -> Accountant records offline cash/bank payment
- `POST /finance/mfs/initiate-bkash/` -> bKash / Nagad payment gateway checkout initiation
- `POST /finance/mfs/verify-callback/` -> MFS IPN webhook verifying transaction and marking invoice PAID
- `GET /finance/receipts/{payment_id}/` -> Printable payment money receipt (টাকা প্রাপ্তি রসিদ)
- `GET /finance/reports/collection-summary/` -> Daily, monthly, and yearly revenue metrics

---

## 8. Notifications & Bulk SMS (`/api/v1/notifications/`)
- `GET, POST /notifications/notices/` -> School circulars and notice board
- `POST /notifications/send-sms/` -> Send individual or broadcast SMS in Bengali Unicode
- `GET /notifications/sms-logs/` -> Real-time delivery report logs (Delivered / Failed)
- `GET /notifications/sms-balance/` -> Remaining SMS credit balance with gateway

---

## 9. Routine / Timetable (`/api/v1/routine/`)
- `GET /routine/section/{section_id}/` -> Weekly class routine grid (Periods 1-7, Sat-Thu)
- `GET /routine/teacher/{teacher_id}/` -> Teacher's personalized weekly teaching schedule
- `POST /routine/slots/` -> Admin schedule period allocation

---

## 10. Leaves & LMS (`/api/v1/leaves/`, `/api/v1/lms/`)
- `GET, POST /leaves/applications/` -> Submit and list sick/casual leave applications
- `PUT /leaves/applications/{id}/status/` -> Approve or reject leave request
- `GET, POST /lms/assignments/` -> Teacher posts homework briefs and learning materials
- `POST /lms/assignments/{id}/submit/` -> Student submits homework text or file link
- `PUT /lms/submissions/{id}/grade/` -> Teacher grades and provides feedback

---

## 11. AI Educational Assistant (`/api/v1/ai/`)
- `POST /ai/chat/` -> LLM context-aware assistant:
  - For Student: "Study Buddy" explaining NCTB syllabus topics
  - For Teacher: "Lesson Plan Assistant" generating creative question rubrics
  - For Admin: "ERP Data Query Assistant" (e.g. "Summarize class 10 attendance this week")
