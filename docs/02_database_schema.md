# 🗄️ Database Schema Specification: PostgreSQL 16+

The relational schema is structured into cohesive domains. All tables include standard audit fields: `created_at (timestamptz)`, `updated_at (timestamptz)`, `is_deleted (bool)` for soft-deletions, and `school_id` for multi-tenant isolation.

---

## 1. Domain: Identity & Access Management (IAM)

### `users_user`
- `id`: UUID (Primary Key)
- `school_id`: FK -> `schools_school.id` (Null for platform Super Admin)
- `email`: VARCHAR(255) (Unique, Index)
- `phone`: VARCHAR(20) (Unique, Index, E.164 BD standard: `+8801XXXXXXXXX`)
- `username`: VARCHAR(100) (Unique, Index)
- `password`: VARCHAR(255) (Argon2 / PBKDF2 hash)
- `role`: VARCHAR(30) (ENUM: `SUPER_ADMIN`, `SCHOOL_ADMIN`, `TEACHER`, `STUDENT`, `PARENT`, `ACCOUNTANT`, `LIBRARIAN`)
- `first_name`: VARCHAR(100)
- `last_name`: VARCHAR(100)
- `bangla_name`: VARCHAR(200) (Unicode UTF-8)
- `avatar`: VARCHAR(500) (Storage URL)
- `is_active`: BOOLEAN (Default: True)
- `is_staff`: BOOLEAN (Default: False)
- `is_superuser`: BOOLEAN (Default: False)
- `last_login`: TIMESTAMPTZ

### `users_userprofile`
- `id`: UUID (PK)
- `user_id`: OneToOne -> `users_user.id`
- `nid_or_birth_cert`: VARCHAR(50) (National ID or Digital 17-digit Birth Certificate No)
- `gender`: VARCHAR(10) (`MALE`, `FEMALE`, `OTHER`)
- `blood_group`: VARCHAR(5) (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`)
- `religion`: VARCHAR(20) (`ISLAM`, `HINDUISM`, `BUDDHISM`, `CHRISTIANITY`, `OTHER`)
- `present_address`: TEXT
- `permanent_address`: TEXT
- `district`: VARCHAR(50) (e.g. Dhaka, Chittagong, Sylhet, Rajshahi)
- `emergency_contact_name`: VARCHAR(100)
- `emergency_contact_phone`: VARCHAR(20)

---

## 2. Domain: Institutional & Academic Structure

### `schools_school`
- `id`: UUID (PK)
- `code`: VARCHAR(50) (Unique identifier)
- `name_en`: VARCHAR(255) (e.g. "Dhaka Model High School & College")
- `name_bn`: VARCHAR(255) (e.g. "ঢাকা মডেল হাই স্কুল অ্যান্ড কলেজ")
- `eiin_number`: VARCHAR(20) (Unique, Official Ministry of Education EIIN)
- `board`: VARCHAR(50) (`DHAKA`, `CHITTAGONG`, `RAJSHAHI`, `DINAJPUR`, `COMILLA`, `BARISAL`, `SYLHET`, `JESSORE`, `MADRASAH`, `TECHNICAL`)
- `established_year`: INT
- `email`: VARCHAR(100)
- `phone`: VARCHAR(20)
- `address`: TEXT
- `logo_url`: VARCHAR(500)
- `principal_signature_url`: VARCHAR(500)
- `currency_symbol`: VARCHAR(10) (Default: '৳')

### `academics_academicyear`
- `id`: UUID (PK)
- `school_id`: FK -> `schools_school.id`
- `name`: VARCHAR(50) (e.g., "2026-2027")
- `start_date`: DATE
- `end_date`: DATE
- `is_current`: BOOLEAN (Default: False)

### `academics_classroom` (Grades 1 to 10)
- `id`: UUID (PK)
- `school_id`: FK -> `schools_school.id`
- `grade_level`: INT (1 to 10)
- `name_en`: VARCHAR(50) (e.g. "Class 10")
- `name_bn`: VARCHAR(50) (e.g. "১০ম শ্রেণি")
- `stage`: VARCHAR(20) (`PRIMARY` 1-5, `JUNIOR` 6-8, `SECONDARY_SSC` 9-10)

### `academics_section`
- `id`: UUID (PK)
- `school_id`: FK -> `schools_school.id`
- `classroom_id`: FK -> `academics_classroom.id`
- `name`: VARCHAR(50) (e.g., "Padma", "Meghna", "Jamuna", "Shapla")
- `shift`: VARCHAR(20) (`MORNING`, `DAY`)
- `medium`: VARCHAR(20) (`BANGLA_MEDIUM`, `ENGLISH_VERSION`)
- `academic_group`: VARCHAR(20) (`GENERAL`, `SCIENCE`, `BUSINESS_STUDIES`, `HUMANITIES`)
- `room_number`: VARCHAR(30)
- `capacity`: INT (Default: 45)
- `class_teacher_id`: FK -> `staff_staffprofile.id` (Nullable)

### `academics_subject`
- `id`: UUID (PK)
- `school_id`: FK -> `schools_school.id`
- `classroom_id`: FK -> `academics_classroom.id`
- `code`: VARCHAR(20) (NCTB Board subject code, e.g., '101' for Bangla, '109' for Math, '136' for Physics)
- `name_en`: VARCHAR(100)
- `name_bn`: VARCHAR(100)
- `academic_group`: VARCHAR(20) (`GENERAL`, `SCIENCE`, `BUSINESS_STUDIES`, `HUMANITIES`)
- `total_marks`: INT (e.g. 100 or 50)
- `has_practical`: BOOLEAN (Default: False)
- `cq_marks`: INT (Default: 70)
- `mcq_marks`: INT (Default: 30)
- `practical_marks`: INT (Default: 0)
- `pass_marks`: INT (Default: 33)

---

## 3. Domain: Student Profiles & Enrollment

### `students_studentprofile`
- `id`: UUID (PK)
- `school_id`: FK -> `schools_school.id`
- `user_id`: OneToOne -> `users_user.id`
- `admission_number`: VARCHAR(50) (Unique per school, Index)
- `board_registration_no`: VARCHAR(50) (For SSC candidates, Nullable)
- `father_name_en`: VARCHAR(100)
- `father_name_bn`: VARCHAR(100)
- `father_occupation`: VARCHAR(100)
- `mother_name_en`: VARCHAR(100)
- `mother_name_bn`: VARCHAR(100)
- `guardian_user_id`: FK -> `users_user.id` (Parent account link)
- `status`: VARCHAR(20) (`ACTIVE`, `INACTIVE`, `PASSED_OUT`, `TRANSFERRED`)

### `students_studentenrollment`
- `id`: UUID (PK)
- `school_id`: FK -> `schools_school.id`
- `student_id`: FK -> `students_studentprofile.id`
- `academic_year_id`: FK -> `academics_academicyear.id`
- `section_id`: FK -> `academics_section.id`
- `roll_number`: INT (Class roll, Index)
- `enrolled_date`: DATE
- `is_active`: BOOLEAN (Default: True)
- Constraint: `Unique(academic_year_id, section_id, roll_number)`

---

## 4. Domain: Attendance System

### `attendance_studentattendance`
- `id`: UUID (PK)
- `school_id`: FK -> `schools_school.id`
- `student_id`: FK -> `students_studentprofile.id`
- `section_id`: FK -> `academics_section.id`
- `date`: DATE (Index)
- `status`: VARCHAR(15) (`PRESENT`, `ABSENT`, `LATE`, `EXCUSED`)
- `entry_time`: TIME (Nullable, captured from Biometric / RFID reader)
- `remarks`: VARCHAR(255)
- `sms_sent`: BOOLEAN (Default: False)
- Constraint: `Unique(student_id, date)`

---

## 5. Domain: Examinations, Grades & Results (NCTB & Board Scale)

### `exams_examterm`
- `id`: UUID (PK)
- `school_id`: FK -> `schools_school.id`
- `academic_year_id`: FK -> `academics_academicyear.id`
- `name`: VARCHAR(100) (e.g., "১ম সাময়িক পরীক্ষা", "অর্ধ-বার্ষিক পরীক্ষা", "বার্ষিক পরীক্ষা", "এসএসসি নির্বাচনী পরীক্ষা")
- `exam_type`: VARCHAR(30) (`FIRST_TERM`, `HALF_YEARLY`, `ANNUAL`, `PRE_TEST_SSC`, `TEST_SSC`, `MODEL_TEST`)
- `start_date`: DATE
- `end_date`: DATE
- `is_published`: BOOLEAN (Default: False)

### `exams_markentry`
- `id`: UUID (PK)
- `school_id`: FK -> `schools_school.id`
- `exam_term_id`: FK -> `exams_examterm.id`
- `student_id`: FK -> `students_studentprofile.id`
- `subject_id`: FK -> `academics_subject.id`
- `cq_score`: DECIMAL(5, 2) (Creative Question / Written)
- `mcq_score`: DECIMAL(5, 2) (Multiple Choice Question)
- `practical_score`: DECIMAL(5, 2) (Lab experiment, if applicable)
- `total_obtained`: DECIMAL(5, 2)
- `letter_grade`: VARCHAR(5) (`A+`, `A`, `A-`, `B`, `C`, `D`, `F`)
- `grade_point`: DECIMAL(3, 2) (5.00, 4.00, 3.50, 3.00, 2.00, 1.00, 0.00)
- `is_passed`: BOOLEAN
- `remarks`: VARCHAR(255)
- Constraint: `Unique(exam_term_id, student_id, subject_id)`

---

## 6. Domain: Fees, Billing & Invoicing (BDT Accounts)

### `finance_feehead`
- `id`: UUID (PK)
- `school_id`: FK -> `schools_school.id`
- `name`: VARCHAR(100) (e.g., "Monthly Tuition / মাসিক বেতন", "Admission Fee", "Session Charge", "Exam Fee", "Scout/Sports")
- `code`: VARCHAR(50)
- `is_recurring`: BOOLEAN

### `finance_feeinvoice`
- `id`: UUID (PK)
- `school_id`: FK -> `schools_school.id`
- `invoice_no`: VARCHAR(50) (Unique, e.g., "INV-2026-00812")
- `student_id`: FK -> `students_studentprofile.id`
- `title`: VARCHAR(200)
- `month`: INT (1-12, optional for monthly billing)
- `year`: INT
- `total_amount`: DECIMAL(10, 2)
- `waiver_amount`: DECIMAL(10, 2) (Scholarship/Medha Britti discount)
- `net_amount`: DECIMAL(10, 2)
- `paid_amount`: DECIMAL(10, 2) (Default: 0.00)
- `due_date`: DATE
- `status`: VARCHAR(20) (`PENDING`, `PARTIAL`, `PAID`, `OVERDUE`)

### `finance_feepayment`
- `id`: UUID (PK)
- `invoice_id`: FK -> `finance_feeinvoice.id`
- `receipt_no`: VARCHAR(50) (Unique)
- `amount_paid`: DECIMAL(10, 2)
- `payment_method`: VARCHAR(30) (`CASH`, `BKASH`, `NAGAD`, `ROCKET`, `BANK_DEPOSIT`, `CARD`)
- `transaction_id`: VARCHAR(100) (MFS TrxID or Bank Voucher No)
- `paid_at`: TIMESTAMPTZ
- `received_by`: FK -> `users_user.id` (Accountant user)

---

## 7. Domain: Timetable, Routine & Library

### `routine_routineslot`
- `id`: UUID (PK)
- `school_id`: FK -> `schools_school.id`
- `section_id`: FK -> `academics_section.id`
- `day_of_week`: VARCHAR(15) (`SATURDAY`, `SUNDAY`, `MONDAY`, `TUESDAY`, `WEDNESDAY`, `THURSDAY`)
- `period_number`: INT (1 to 7)
- `start_time`: TIME
- `end_time`: TIME
- `subject_id`: FK -> `academics_subject.id`
- `teacher_id`: FK -> `staff_staffprofile.id`
- `room_number`: VARCHAR(30)

### `library_book`
- `id`: UUID (PK)
- `school_id`: FK -> `schools_school.id`
- `accession_no`: VARCHAR(50) (Unique)
- `title`: VARCHAR(255)
- `author`: VARCHAR(255)
- `publisher`: VARCHAR(255)
- `isbn`: VARCHAR(50)
- `category`: VARCHAR(100)
- `quantity`: INT
- `available_copies`: INT

### `library_bookissue`
- `id`: UUID (PK)
- `book_id`: FK -> `library_book.id`
- `user_id`: FK -> `users_user.id` (Student or Teacher)
- `issue_date`: DATE
- `due_date`: DATE
- `return_date`: DATE (Nullable)
- `fine_amount`: DECIMAL(8, 2) (Default: 0.00)
- `status`: VARCHAR(20) (`ISSUED`, `RETURNED`, `LOST`, `OVERDUE`)

---

## 8. Domain: Notifications, SMS & Online Leave

### `notifications_smslog`
- `id`: UUID (PK)
- `school_id`: FK -> `schools_school.id`
- `recipient_phone`: VARCHAR(20)
- `recipient_user_id`: FK -> `users_user.id` (Nullable)
- `sms_type`: VARCHAR(30) (`ATTENDANCE_ABSENT`, `EXAM_RESULT`, `FEE_REMINDER`, `GENERAL_NOTICE`, `OTP`)
- `message_body`: TEXT (UTF-8 Unicode for Bengali text)
- `gateway_response`: JSONB
- `status`: VARCHAR(20) (`QUEUED`, `SENT`, `FAILED`)
- `sent_at`: TIMESTAMPTZ

### `leaves_leaveapplication`
- `id`: UUID (PK)
- `school_id`: FK -> `schools_school.id`
- `applicant_user_id`: FK -> `users_user.id` (Student or Teacher)
- `start_date`: DATE
- `end_date`: DATE
- `reason`: TEXT
- `document_url`: VARCHAR(500) (Medical certificate or application letter)
- `status`: VARCHAR(20) (`PENDING`, `APPROVED`, `REJECTED`)
- `action_by_user_id`: FK -> `users_user.id` (Class Teacher / Principal)
- `action_remarks`: TEXT
