# 👥 Role-Based Access Control (RBAC) & Permissions Matrix

The ERP implements strict role separation. Permissions are validated in Django using DRF Permission Classes and in Next.js using Route Middleware + Component-level Permission Gates.

---

## 1. Role Definitions

1. **Super Admin**: Platform Owner / Multi-tenant supervisor. Full system control, tenant provisioning, system audit logs, global settings.
2. **School Admin (Principal / Headmaster)**: Full operational authority over their assigned institution. Admissions, Staff HR, Class assignments, Exam publication, Financial approval, Bulk SMS dispatch.
3. **Teacher (Class & Subject Teacher)**: Attendance recording for assigned sections, Gradebook entry for taught subjects, Homework assignment, Leave application verification, Student performance analysis.
4. **Student**: View personalized routine, attendance history, term report cards (GPA 5.0), download printable Admit Card & Student ID, submit homework, view fee statements.
5. **Parent / Guardian (অভিভাবক)**: Track child's real-time attendance, test results, fee payment portal (bKash/Nagad), submit leave applications, view teacher contacts.
6. **Accountant (হিসাবরক্ষক)**: Fee structure setup, invoice generation, payment receipts collection, expense management, bank reconciliation, trial balance.
7. **Librarian (গ্রন্থাগারিক)**: Library catalog management, accession registers, book issue/return tracking, overdue fine collection.

---

## 2. Granular Permissions Matrix

| Module / Operation | Super Admin | School Admin | Teacher | Student | Parent | Accountant | Librarian |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **Tenant / School Settings** | Full | Full | Read | - | - | - | - |
| **User & Staff Management** | Full | Full | - | - | - | - | - |
| **Student Admission & Profile**| Full | Full | Read | Own | Child | Read | Read |
| **Attendance (Take Roll Call)**| Full | Full | Assigned | - | - | - | - |
| **Attendance (View)** | Full | Full | Assigned | Own | Child | Read | - |
| **Exam Setup & Scheduling** | Full | Full | Read | Read | Read | - | - |
| **Marks Entry & Grading** | Full | Full | Assigned | - | - | - | - |
| **Result Publication** | Full | Full | - | - | - | - | - |
| **View Result / Report Card** | Full | Full | Read | Own | Child | - | - |
| **Print Admit & ID Cards** | Full | Full | Full | Own | Child | - | - |
| **Fee Structure & Billing** | Full | Full | - | - | - | Full | - |
| **Collect Payments & Receipts**| Full | Full | - | - | Pay | Full | - |
| **General Ledger & Accounting**| Full | Full | - | - | - | Full | - |
| **Routine / Timetable Setup** | Full | Full | View | View | View | - | - |
| **Library Management** | Full | Full | Borrow | Borrow | - | - | Full |
| **Transport Management** | Full | Full | Read | Read | Read | - | - |
| **Send Guardian SMS Alerts** | Full | Full | Limited | - | - | Limited | - |
| **Leave Approval** | Full | Full | Assigned | Apply | Apply | - | - |
| **LMS & Homework Post** | Full | Full | Full | Submit | Read | - | - |
| **AI Assistant (Study / Plan)**| Full | Full | Full | Full | - | - | - |
