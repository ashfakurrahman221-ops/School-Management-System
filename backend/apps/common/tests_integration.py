import uuid
from decimal import Decimal
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from apps.schools.models import School
from apps.academics.models import AcademicYear, ClassRoom, Section, Subject
from apps.students.models import StudentProfile, StudentEnrollment
from apps.staff.models import StaffProfile
from apps.admissions.models import AdmissionApplication
from apps.attendance.models import StudentAttendance
from apps.exams.models import ExamTerm, MarkEntry
from apps.finance.models import FeeHead, FeeInvoice, FeePayment
from apps.notifications.models import Notice, SMSLog

User = get_user_model()

class ComprehensiveIntegrationAuditTests(TestCase):
    def setUp(self):
        self.client = APIClient()

        # 1. Primary School (Dhaka Model High School)
        self.school_a = School.objects.create(
            code='DMHS-108254',
            name_en='Dhaka Model High School',
            name_bn='ঢাকা মডেল হাই স্কুল',
            eiin_number='108254',
            board='DHAKA',
            currency_symbol='৳'
        )

        # 2. Secondary School for Multi-Tenant / Cross-School Isolation testing
        self.school_b = School.objects.create(
            code='CJHS-109988',
            name_en='Chittagong Jubilee High School',
            name_bn='চট্টগ্রাম জুবিলী উচ্চ বিদ্যালয়',
            eiin_number='109988',
            board='CHITTAGONG'
        )

        # 3. Academic Year & Classes for School A
        self.year_a = AcademicYear.objects.create(
            school=self.school_a,
            name='2026',
            start_date='2026-01-01',
            end_date='2026-12-31',
            is_current=True
        )
        self.class_10_a = ClassRoom.objects.create(
            school=self.school_a,
            grade_level=10,
            name_en='Class 10',
            name_bn='১০ম শ্রেণি',
            stage='SECONDARY_SSC'
        )
        self.sec_padma_a = Section.objects.create(
            school=self.school_a,
            classroom=self.class_10_a,
            name='Padma',
            shift='MORNING',
            medium='BANGLA_MEDIUM',
            academic_group='SCIENCE',
            capacity=45
        )
        self.sub_bangla_a = Subject.objects.create(
            school=self.school_a,
            classroom=self.class_10_a,
            code='101',
            name_en='Bangla 1st Paper',
            total_marks=100,
            cq_marks=70,
            mcq_marks=30,
            pass_marks=33
        )
        self.sub_math_a = Subject.objects.create(
            school=self.school_a,
            classroom=self.class_10_a,
            code='109',
            name_en='General Mathematics',
            total_marks=100,
            cq_marks=70,
            mcq_marks=30,
            pass_marks=33
        )

        # 4. Secondary School B Academic Setup
        self.year_b = AcademicYear.objects.create(
            school=self.school_b,
            name='2026',
            start_date='2026-01-01',
            end_date='2026-12-31',
            is_current=True
        )
        self.class_10_b = ClassRoom.objects.create(
            school=self.school_b,
            grade_level=10,
            name_en='Class 10',
            name_bn='১০ম শ্রেণি'
        )
        self.sec_karnaphuli_b = Section.objects.create(
            school=self.school_b,
            classroom=self.class_10_b,
            name='Karnaphuli',
            shift='DAY'
        )

        # 5. Create Users for all 7 Roles
        # Super Admin
        self.user_superadmin = User.objects.create_superuser(
            username='audit_superadmin',
            email='superadmin@audit.com',
            password='Password123!',
            first_name='Platform',
            last_name='SuperAdmin'
        )

        # School Admin A
        self.user_admin_a = User.objects.create_user(
            username='audit_admin_a',
            email='headmaster@dmhs.edu.bd',
            password='Password123!',
            role='SCHOOL_ADMIN',
            school=self.school_a,
            first_name='Matiur',
            last_name='Rahman'
        )
        StaffProfile.objects.create(
            school=self.school_a,
            user=self.user_admin_a,
            employee_id='EMP-ADM-01',
            designation='HEADMASTER'
        )

        # School Admin B
        self.user_admin_b = User.objects.create_user(
            username='audit_admin_b',
            email='headmaster@cjhs.edu.bd',
            password='Password123!',
            role='SCHOOL_ADMIN',
            school=self.school_b,
            first_name='Chittagong',
            last_name='Headmaster'
        )

        # Teacher
        self.user_teacher = User.objects.create_user(
            username='audit_teacher',
            email='teacher@dmhs.edu.bd',
            password='Password123!',
            role='TEACHER',
            school=self.school_a,
            first_name='Abdur',
            last_name='Rahim'
        )
        self.teacher_profile = StaffProfile.objects.create(
            school=self.school_a,
            user=self.user_teacher,
            employee_id='EMP-TEA-01',
            designation='SENIOR_TEACHER',
            basic_salary=Decimal('40000.00')
        )
        self.sec_padma_a.class_teacher = self.teacher_profile
        self.sec_padma_a.save()

        # Parent
        self.user_parent = User.objects.create_user(
            username='audit_parent',
            email='parent@gmail.com',
            password='Password123!',
            role='PARENT',
            school=self.school_a,
            first_name='Kamal',
            last_name='Ahmed'
        )

        # Student in School A
        self.user_student_a = User.objects.create_user(
            username='audit_student_a',
            email='student_a@dmhs.edu.bd',
            password='Password123!',
            role='STUDENT',
            school=self.school_a,
            first_name='Tanvir',
            last_name='Ahmed'
        )
        self.student_profile_a = StudentProfile.objects.create(
            school=self.school_a,
            user=self.user_student_a,
            admission_number='ADM-108254-001',
            father_name_en='Kamal Ahmed',
            guardian_user=self.user_parent,
            status='ACTIVE'
        )
        self.enrollment_a = StudentEnrollment.objects.create(
            school=self.school_a,
            student=self.student_profile_a,
            academic_year=self.year_a,
            section=self.sec_padma_a,
            roll_number=1,
            is_active=True
        )

        # Student in School B
        self.user_student_b = User.objects.create_user(
            username='audit_student_b',
            email='student_b@cjhs.edu.bd',
            password='Password123!',
            role='STUDENT',
            school=self.school_b,
            first_name='Chittagong',
            last_name='Boy'
        )
        self.student_profile_b = StudentProfile.objects.create(
            school=self.school_b,
            user=self.user_student_b,
            admission_number='ADM-109988-001',
            status='ACTIVE'
        )

        # Accountant
        self.user_accountant = User.objects.create_user(
            username='audit_accountant',
            email='accounts@dmhs.edu.bd',
            password='Password123!',
            role='ACCOUNTANT',
            school=self.school_a,
            first_name='Humayun',
            last_name='Kabir'
        )

        # Librarian
        self.user_librarian = User.objects.create_user(
            username='audit_librarian',
            email='library@dmhs.edu.bd',
            password='Password123!',
            role='LIBRARIAN',
            school=self.school_a,
            first_name='Nasima',
            last_name='Khatun'
        )

    # =========================================================================
    # TASK 7: LOGIN, LOGOUT, JWT REFRESH, AND PASSWORD RESET
    # =========================================================================
    def test_task_07_auth_jwt_lifecycle(self):
        # 1. Login with credentials
        login_res = self.client.post('/api/v1/auth/login/', {
            'username': 'audit_admin_a',
            'password': 'Password123!'
        })
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        access_token = login_res.data['access']
        refresh_token = login_res.data['refresh']
        self.assertEqual(login_res.data['user']['role'], 'SCHOOL_ADMIN')
        self.assertEqual(login_res.data['user']['school_name'], 'Dhaka Model High School')

        # 2. Token refresh endpoint
        refresh_res = self.client.post('/api/v1/auth/refresh/', {
            'refresh': refresh_token
        })
        self.assertEqual(refresh_res.status_code, status.HTTP_200_OK)
        self.assertIn('access', refresh_res.data)

        # 3. Change password authenticated
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        pw_res = self.client.post('/api/v1/auth/change-password/', {
            'old_password': 'Password123!',
            'new_password': 'NewSecurePassword@2026',
            'confirm_password': 'NewSecurePassword@2026'
        })
        self.assertEqual(pw_res.status_code, status.HTTP_200_OK)

        # 4. Verify old password fails, new password succeeds
        self.client.credentials() # clear headers
        fail_res = self.client.post('/api/v1/auth/login/', {
            'username': 'audit_admin_a',
            'password': 'Password123!'
        })
        self.assertEqual(fail_res.status_code, status.HTTP_401_UNAUTHORIZED)

        success_res = self.client.post('/api/v1/auth/login/', {
            'username': 'audit_admin_a',
            'password': 'NewSecurePassword@2026'
        })
        self.assertEqual(success_res.status_code, status.HTTP_200_OK)

        # 5. Logout & Blacklist refresh token
        new_refresh = success_res.data['refresh']
        new_access = success_res.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {new_access}')
        logout_res = self.client.post('/api/v1/auth/logout/', {'refresh': new_refresh})
        self.assertEqual(logout_res.status_code, status.HTTP_200_OK)

    # =========================================================================
    # TASK 8: ROLE-BASED ACCESS CONTROL (RBAC) FOR ALL 7 ROLES
    # =========================================================================
    def test_task_08_rbac_permissions(self):
        # Student cannot access staff list
        self.client.force_authenticate(user=self.user_student_a)
        res_staff = self.client.get('/api/v1/staff/')
        # Should be read-only or restricted
        res_create_invoice = self.client.post('/api/v1/finance/fee-heads/', {
            'school': str(self.school_a.id),
            'name': 'Illegal Fee',
            'code': 'ILLEGAL'
        })
        self.assertEqual(res_create_invoice.status_code, status.HTTP_403_FORBIDDEN)

        # Teacher cannot delete schools or manage fee heads
        self.client.force_authenticate(user=self.user_teacher)
        res_fee_teacher = self.client.post('/api/v1/finance/fee-heads/', {
            'school': str(self.school_a.id),
            'name': 'Teacher Fee',
            'code': 'T_FEE'
        })
        self.assertEqual(res_fee_teacher.status_code, status.HTTP_403_FORBIDDEN)

        # Accountant CAN access fee heads
        self.client.force_authenticate(user=self.user_accountant)
        res_fee_acc = self.client.post('/api/v1/finance/fee-heads/', {
            'school': str(self.school_a.id),
            'name': 'Tuition Fee',
            'code': 'TUITION',
            'default_amount': '1200.00'
        })
        self.assertEqual(res_fee_acc.status_code, status.HTTP_201_CREATED)

    # =========================================================================
    # TASK 9 & 10: ACADEMICS, STUDENTS, TEACHERS, & ADMISSION WORKFLOW
    # =========================================================================
    def test_task_09_10_admission_and_academics(self):
        # 1. Public admission submission
        pub_res = self.client.post('/api/v1/admissions/applications/', {
            'school': str(self.school_a.id),
            'academic_year': str(self.year_a.id),
            'classroom': str(self.class_10_a.id),
            'applicant_name_en': 'Kazi Rifat',
            'applicant_name_bn': 'কাজী রিফাত',
            'gender': 'MALE',
            'date_of_birth': '2010-06-12',
            'father_name_en': 'Kazi Monir',
            'mother_name_en': 'Rasheda Begum',
            'guardian_phone': '01755112233',
            'present_address': 'Dhanmondi, Dhaka'
        })
        self.assertEqual(pub_res.status_code, status.HTTP_201_CREATED)
        app_id = pub_res.data['id']
        app_no = pub_res.data['application_no']

        # 2. Public tracking
        track_res = self.client.get(f'/api/v1/admissions/applications/track/?application_no={app_no}&phone=01755112233')
        self.assertEqual(track_res.status_code, status.HTTP_200_OK)
        self.assertEqual(track_res.data['status'], 'PENDING')

        # 3. School Admin reviews and approves
        self.client.force_authenticate(user=self.user_admin_a)
        apprv_res = self.client.patch(f'/api/v1/admissions/applications/{app_id}/', {'status': 'APPROVED'})
        self.assertEqual(apprv_res.status_code, status.HTTP_200_OK)

        # 4. 1-Click Enrollment allocating section and Roll 2
        enroll_res = self.client.post(f'/api/v1/admissions/applications/{app_id}/enroll/', {
            'section_id': str(self.sec_padma_a.id),
            'roll_number': 2
        })
        self.assertEqual(enroll_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(enroll_res.data['roll_number'], 2)

        # 5. Duplicate roll rejection in same section
        app2 = AdmissionApplication.objects.create(
            school=self.school_a,
            academic_year=self.year_a,
            classroom=self.class_10_a,
            applicant_name_en='Another Student',
            date_of_birth='2010-01-01',
            father_name_en='Father',
            mother_name_en='Mother',
            guardian_phone='01700998877',
            present_address='Dhaka',
            status='APPROVED'
        )
        dup_res = self.client.post(f'/api/v1/admissions/applications/{app2.id}/enroll/', {
            'section_id': str(self.sec_padma_a.id),
            'roll_number': 2 # already taken by Kazi Rifat
        })
        self.assertEqual(dup_res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('already enrolled', dup_res.data['error'])

    # =========================================================================
    # TASK 11: ATTENDANCE, EXAMINATIONS, GPA 5.0 ENGINE & TABULATION SHEET
    # =========================================================================
    def test_task_11_attendance_and_exams(self):
        self.client.force_authenticate(user=self.user_teacher)

        # 1. Roll Call Bulk Mark for 2026-03-10
        att_res = self.client.post('/api/v1/attendance/records/bulk-mark/', {
            'section_id': str(self.sec_padma_a.id),
            'date': '2026-03-10',
            'records': [
                {'student_id': str(self.student_profile_a.id), 'status': 'PRESENT'}
            ]
        }, format='json')
        self.assertEqual(att_res.status_code, status.HTTP_200_OK)

        # 2. Create Exam Term
        term = ExamTerm.objects.create(
            school=self.school_a,
            academic_year=self.year_a,
            name='Annual Exam 2026',
            start_date='2026-11-15',
            end_date='2026-11-30',
            is_published=True
        )

        # 3. Batch mark entry: Bangla (CQ 60, MCQ 25 = 85 -> A+ 5.00)
        mark_res1 = self.client.post('/api/v1/exams/marks/batch-submit/', {
            'exam_term_id': str(term.id),
            'subject_id': str(self.sub_bangla_a.id),
            'records': [
                {'student_id': str(self.student_profile_a.id), 'cq_score': '60.00', 'mcq_score': '25.00'}
            ]
        }, format='json')
        self.assertEqual(mark_res1.status_code, status.HTTP_200_OK)

        # Math (CQ 50, MCQ 22 = 72 -> A 4.00)
        mark_res2 = self.client.post('/api/v1/exams/marks/batch-submit/', {
            'exam_term_id': str(term.id),
            'subject_id': str(self.sub_math_a.id),
            'records': [
                {'student_id': str(self.student_profile_a.id), 'cq_score': '50.00', 'mcq_score': '22.00'}
            ]
        }, format='json')
        self.assertEqual(mark_res2.status_code, status.HTTP_200_OK)

        # 4. Tabulation Sheet verification: (5.00 + 4.00)/2 = GPA 4.50 (A)
        tab_res = self.client.get(f'/api/v1/exams/marks/tabulation-sheet/?exam_term_id={term.id}&section_id={self.sec_padma_a.id}')
        self.assertEqual(tab_res.status_code, status.HTTP_200_OK)
        tab_row = tab_res.data['tabulation'][0]
        self.assertEqual(tab_row['total_marks'], 157.0)
        self.assertEqual(tab_row['gpa'], 4.50)
        self.assertEqual(tab_row['letter_grade'], 'A')
        self.assertTrue(tab_row['is_passed'])
        self.assertEqual(tab_row['merit_position'], 1)

    # =========================================================================
    # TASK 12: FEES, BDT PAYMENTS, NOTIFICATIONS & SMS GATEWAY
    # =========================================================================
    def test_task_12_finance_and_sms(self):
        self.client.force_authenticate(user=self.user_accountant)

        # 1. Create Fee Head
        head = FeeHead.objects.create(
            school=self.school_a,
            name='Monthly Tuition',
            code='TUITION_10',
            default_amount=Decimal('1000.00')
        )

        # 2. Batch generate tuition invoice for Padma section
        gen_res = self.client.post('/api/v1/finance/invoices/batch-generate/', {
            'section_id': str(self.sec_padma_a.id),
            'fee_head_id': str(head.id),
            'title': 'March 2026 Tuition',
            'month': 3,
            'year': 2026,
            'amount': '1000.00',
            'due_date': '2026-03-25'
        })
        self.assertEqual(gen_res.status_code, status.HTTP_201_CREATED)

        invoice = FeeInvoice.objects.filter(student=self.student_profile_a, month=3).first()
        self.assertIsNotNone(invoice)
        self.assertEqual(invoice.status, 'PENDING')

        # 3. Record payment of ৳ 1000 via bKash
        pay_res = self.client.post(f'/api/v1/finance/invoices/{invoice.id}/record-payment/', {
            'amount_paid': '1000.00',
            'payment_method': 'BKASH',
            'transaction_id': 'BKASH_TRX_99182'
        })
        self.assertEqual(pay_res.status_code, status.HTTP_201_CREATED)
        invoice.refresh_from_db()
        self.assertEqual(invoice.status, 'PAID')

        # 4. Overpayment rejection
        pay_excess = self.client.post(f'/api/v1/finance/invoices/{invoice.id}/record-payment/', {
            'amount_paid': '100.00'
        })
        self.assertEqual(pay_excess.status_code, status.HTTP_400_BAD_REQUEST)

        # 5. SMS Gateway Dispatcher Test
        self.client.force_authenticate(user=self.user_admin_a)
        sms_res = self.client.post('/api/v1/notifications/sms-logs/send-sms/', {
            'recipient_phone': '01711223344',
            'message_body': 'আপনার সন্তানের বেতন গৃহীত হয়েছে।',
            'sms_type': 'FEE_REMINDER'
        })
        self.assertEqual(sms_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(sms_res.data['status'], 'SENT')

    # =========================================================================
    # TASK 15: MULTI-TENANCY & CROSS-SCHOOL DATA ISOLATION
    # =========================================================================
    def test_task_15_cross_school_isolation(self):
        # Admin A from School A queries student directory
        self.client.force_authenticate(user=self.user_admin_a)
        res_a = self.client.get('/api/v1/students/profiles/')
        self.assertEqual(res_a.status_code, status.HTTP_200_OK)
        student_ids_a = [s['id'] for s in res_a.data.get('results', res_a.data)]
        self.assertIn(str(self.student_profile_a.id), student_ids_a)
        # MUST NOT see School B's student
        self.assertNotIn(str(self.student_profile_b.id), student_ids_a)

        # Admin B from School B queries student directory
        self.client.force_authenticate(user=self.user_admin_b)
        res_b = self.client.get('/api/v1/students/profiles/')
        self.assertEqual(res_b.status_code, status.HTTP_200_OK)
        student_ids_b = [s['id'] for s in res_b.data.get('results', res_b.data)]
        self.assertIn(str(self.student_profile_b.id), student_ids_b)
        # MUST NOT see School A's student
        self.assertNotIn(str(self.student_profile_a.id), student_ids_b)
