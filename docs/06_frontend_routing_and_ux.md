# 🖥️ Frontend Architecture & UI/UX Design Specification

The frontend is constructed with **Next.js 14+ App Router**, **TypeScript**, **Tailwind CSS**, and **Shadcn UI**. It features dual-language support (**বাংলা ও English**), high-contrast accessibility, and dedicated print stylesheet rules for official government school documents.

---

## 1. Next.js Routing Map (App Router)

### Public Routes `(public)/`
- `/` -> Institution Showcase, Welcome Message from Headmaster, Notice Board, Quick Links.
- `/admission` -> Responsive Multi-Step Online Admission Application Form with image & birth certificate upload.
- `/results` -> Public Board-style result search portal (Search by Roll, Registration & Exam Term).
- `/login` -> Unified Authentication screen with auto-redirect to respective role dashboard.

### Protected Role Dashboard Routes `(dashboard)/`
All protected routes live under the authenticated layout (`/dashboard/layout.tsx`) with dynamic role-based navigation sidebar and breadcrumbs.

#### 1. Admin Portal (`/dashboard/admin/`)
- `/dashboard/admin` -> High-level KPI Dashboard (Enrollment, Fees Collected, Attendance Rate, Class Ratios).
- `/dashboard/admin/students` -> Comprehensive student directory, enrollment, transfer certificate (TC) generator.
- `/dashboard/admin/teachers` -> Faculty directory, subject allocation, employee contracts.
- `/dashboard/admin/classes` -> Class 1-10 management, sections (Padma, Meghna), shift management (Morning/Day).
- `/dashboard/admin/attendance` -> School-wide attendance overview, biometric hardware sync monitor.
- `/dashboard/admin/exams` -> Exam term setup, routine generator, tabulation sheet generator, result publication.
- `/dashboard/admin/cards/admit-card` -> Bulk printable Exam Admit Card generator.
- `/dashboard/admin/cards/id-card` -> Digital Student ID Card generator with QR & Barcode.
- `/dashboard/admin/sms` -> Guardian Bulk SMS dispatch portal with live delivery logs.
- `/dashboard/admin/finance` -> Fee structure, invoice generation, expense vouchers.
- `/dashboard/admin/reports` -> Ministry / Board compliance reports, attendance statistics, financial balance sheet.

#### 2. Teacher Portal (`/dashboard/teacher/`)
- `/dashboard/teacher` -> Today's schedule, pending roll call alert, upcoming submission deadlines.
- `/dashboard/teacher/attendance` -> 1-Click Roll Call sheet (Present, Absent, Late, Excused) with date picker.
- `/dashboard/teacher/gradebook` -> NCTB CQ & MCQ marks input table with automatic GPA 5.0 and letter grade calculation.
- `/dashboard/teacher/routine` -> Personalized weekly period routine.
- `/dashboard/teacher/homework` -> Create coursework briefs, set deadlines, grade student submissions.
- `/dashboard/teacher/leaves` -> Review and approve student leave applications.

#### 3. Student Portal (`/dashboard/student/`)
- `/dashboard/student` -> Academic summary, today's routine, current overall GPA, fee status.
- `/dashboard/student/grades` -> Term-wise official Report Card with marks breakdown, GPA, and print button.
- `/dashboard/student/admit-card` -> Printable Exam Admit Card with instructions and timetable.
- `/dashboard/student/id-card` -> View and print digital student ID card.
- `/dashboard/student/attendance` -> Monthly calendar view of attendance records.
- `/dashboard/student/homework` -> View assigned tasks, download materials, submit coursework.
- `/dashboard/student/fees` -> Invoices, payment receipts, and online fee payment via bKash/Nagad.
- `/dashboard/student/leaves` -> Apply for medical/family leave.
- `/dashboard/student/ai-tutor` -> Interactive AI Study Buddy for NCTB textbook doubts.

#### 4. Parent / Guardian Portal (`/dashboard/parent/`)
- `/dashboard/parent` -> Child progress overview, daily attendance status, alerts.
- `/dashboard/parent/academic-report` -> Child's performance graph and report card.
- `/dashboard/parent/fees` -> 1-Click tuition fee settlement via Mobile Financial Services (bKash/Nagad).
- `/dashboard/parent/leave-application` -> Submit leave application on behalf of student.
- `/dashboard/parent/teacher-contact` -> Homeroom teacher direct email and phone contact.

#### 5. Accountant Portal (`/dashboard/accountant/`)
- `/dashboard/accountant` -> Cash in hand, bank balance, daily collection counter.
- `/dashboard/accountant/fee-collection` -> Fast student fee collection desk (search by roll/ID, select fee heads, print receipt).
- `/dashboard/accountant/invoices` -> Fee invoice generation and waiver approval.
- `/dashboard/accountant/vouchers` -> Debit / Credit vouchers for school expenditures.
- `/dashboard/accountant/reports` -> Daily collection summary, unpaid fee list.

#### 6. Librarian Portal (`/dashboard/librarian/`)
- `/dashboard/librarian` -> Book catalog, barcode search, book issue/return desk, overdue fines.

---

## 2. Print Document Layout Standards (CSS `@media print`)

All printable artifacts are built with pixel-perfect A4 / ID Card dimensions:
1. **Admit Card**: Standard half A4 landscape or portrait; includes School EIIN, Student photo, Exam hall rules in Bengali, Subject timetable, Invigilator signature box, Principal signature with official seal.
2. **Student ID Card**: Standard CR80 dimensions (85.60 × 53.98 mm); dual-sided print with blood group badge, QR code holding student verification URL, barcode containing Student ID.
3. **Fee Money Receipt (টাকা প্রাপ্তি রসিদ)**: Dual-copy (Student Copy & Office Copy) perforated design with itemized fee heads, total paid in words (কথায়: ... টাকা মাত্র), and cashier signature.
4. **Tabulation Sheet (নম্বর ফর্দ)**: Standard A3 / A4 landscape tabular format showing Roll, Student Name, Subject CQ, MCQ, Total, GP, Grade, and Total GPA.
