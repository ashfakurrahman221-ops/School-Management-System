import os
import sys
import django

# Setup Django environment
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from rest_framework.test import APIClient
from rest_framework import status
from django.contrib.auth import get_user_model
from apps.schools.models import School
from apps.academics.models import AcademicYear, ClassRoom, Section, Subject
from apps.students.models import StudentProfile, StudentEnrollment
from apps.staff.models import StaffProfile
from apps.finance.models import FeeHead, FeeInvoice
from apps.exams.models import ExamTerm, MarkEntry
from apps.notifications.models import Notice

User = get_user_model()

def run_comprehensive_endpoint_verification():
    client = APIClient()
    results = []

    def record(name, passed, detail=""):
        status_str = "PASS" if passed else "FAIL"
        results.append((name, status_str, detail))
        print(f"[{status_str}] {name}: {detail}")

    print("=====================================================================")
    print("STARTING FULL ENDPOINT & DATABASE OPERATION VERIFICATION")
    print("=====================================================================")

    # 1. Test Authentication for all 7 roles (testing both username and email login)
    roles = [
        ("Super Admin", "superadmin", "SuperAdmin@123"),
        ("School Admin", "headmaster@dhakamodel.edu.bd", "Headmaster@123"),
        ("Teacher", "teacher_rahim", "Teacher@123"),
        ("Student", "tanvir@dhakamodel.edu.bd", "Student@123"),
        ("Parent", "parent_kamal", "Parent@123"),
        ("Accountant", "accounts@dhakamodel.edu.bd", "Accountant@123"),
        ("Librarian", "librarian_nasima", "Librarian@123"),
    ]

    tokens = {}
    for role_name, identifier, password in roles:
        payload = {'username': identifier, 'password': password}
        res = client.post('/api/v1/auth/login/', payload, format='json')
        if res.status_code == status.HTTP_200_OK and 'access' in res.data:
            tokens[role_name] = res.data['access']
            record(f"Auth Login - {role_name}", True, f"JWT received, user={res.data['user']['email']}")
        else:
            record(f"Auth Login - {role_name}", False, f"Status: {res.status_code}, data={res.data}")

    # 2. Test /api/v1/auth/me/ with School Admin token
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['School Admin']}")
    me_res = client.get('/api/v1/auth/me/')
    record("Auth /me Endpoint", me_res.status_code == 200, f"Role: {me_res.data.get('role')}")

    # 3. Test Token Refresh
    admin_refresh = client.post('/api/v1/auth/login/', {'username': 'headmaster', 'password': 'Headmaster@123'}, format='json').data['refresh']
    # Clear client credentials for refresh
    anon_client = APIClient()
    refresh_res = anon_client.post('/api/v1/auth/refresh/', {'refresh': admin_refresh}, format='json')
    record("Auth Token Refresh", refresh_res.status_code == 200 and 'access' in refresh_res.data, "New access token generated")

    # 4. Test School Profile endpoints
    school_res = client.get('/api/v1/schools/')
    record("Schools List Endpoint", school_res.status_code == 200, f"Total schools: {len(school_res.data.get('results', []))}")

    # 5. Test Academics endpoints
    years_res = client.get('/api/v1/academics/years/')
    record("Academics Academic Years", years_res.status_code == 200, f"Years count: {len(years_res.data.get('results', []))}")

    classes_res = client.get('/api/v1/academics/classes/')
    record("Academics Classrooms", classes_res.status_code == 200, f"Classes count: {len(classes_res.data.get('results', []))}")

    sections_res = client.get('/api/v1/academics/sections/')
    record("Academics Sections", sections_res.status_code == 200, f"Sections count: {len(sections_res.data.get('results', []))}")

    subjects_res = client.get('/api/v1/academics/subjects/')
    record("Academics Subjects", subjects_res.status_code == 200, f"Subjects count: {len(subjects_res.data.get('results', []))}")

    # 6. Test Students & Staff endpoints
    students_res = client.get('/api/v1/students/profiles/')
    record("Students Directory", students_res.status_code == 200, f"Students count: {len(students_res.data.get('results', []))}")

    enroll_res = client.get('/api/v1/students/enrollments/')
    record("Enrollments List", enroll_res.status_code == 200, f"Enrollments count: {len(enroll_res.data.get('results', []))}")

    staff_res = client.get('/api/v1/staff/')
    record("Staff Directory", staff_res.status_code == 200, f"Staff count: {len(staff_res.data.get('results', []))}")

    # 7. Test Admission Public Portal endpoints
    school = School.objects.first()
    year = AcademicYear.objects.first()
    classroom = ClassRoom.objects.first()

    public_client = APIClient()
    app_data = {
        'school': str(school.id),
        'academic_year': str(year.id),
        'classroom': str(classroom.id),
        'applicant_name_en': 'Kamal Hossain',
        'applicant_name_bn': 'কামাল হোসেন',
        'gender': 'MALE',
        'date_of_birth': '2012-05-15',
        'father_name_en': 'Mizanur Rahman',
        'father_phone': '01811998877',
        'mother_name_en': 'Fatema Begum',
        'guardian_phone': '01811998877',
        'present_address': 'Dhanmondi, Dhaka'
    }
    apply_res = public_client.post('/api/v1/admissions/applications/', app_data, format='json')
    app_no = apply_res.data.get('application_no')
    record("Public Admission Apply", apply_res.status_code == 201, f"Application code: {app_no}")

    track_res = public_client.get(f'/api/v1/admissions/applications/track/?application_no={app_no}&phone=01811998877')
    record("Public Admission Tracking", track_res.status_code == 200, f"Status: {track_res.data.get('status')}")

    # 8. Test Attendance endpoints
    attendance_sum = client.get('/api/v1/attendance/records/summary/')
    record("Attendance Summary", attendance_sum.status_code == 200, f"Summary keys: {list(attendance_sum.data.keys())}")

    # Bulk-mark attendance
    sec = Section.objects.first()
    student = StudentProfile.objects.first()
    if sec and student:
        bulk_att_res = client.post('/api/v1/attendance/records/bulk-mark/', {
            'section_id': str(sec.id),
            'date': '2026-11-21',
            'records': [
                {'student_id': str(student.id), 'status': 'PRESENT', 'remarks': 'On time'}
            ]
        }, format='json')
        record("Attendance Bulk Mark", bulk_att_res.status_code == 200, f"Created: {bulk_att_res.data.get('created')}, Updated: {bulk_att_res.data.get('updated')}")

    # 9. Test Exams & Results
    terms_res = client.get('/api/v1/exams/terms/')
    record("Exam Terms List", terms_res.status_code == 200, f"Terms count: {len(terms_res.data.get('results', []))}")

    term = ExamTerm.objects.first()
    subj = Subject.objects.filter(classroom=classroom).first()
    if term and sec and subj and student:
        # Batch submit marks
        marks_res = client.post('/api/v1/exams/marks/batch-submit/', {
            'exam_term_id': str(term.id),
            'subject_id': str(subj.id),
            'records': [
                {'student_id': str(student.id), 'cq_score': 60, 'mcq_score': 25, 'practical_score': 0}
            ]
        }, format='json')
        record("Exam Batch Marks Submit", marks_res.status_code == 200, f"Saved: {marks_res.data.get('entries_saved')}")

        tab_res = client.get(f'/api/v1/exams/marks/tabulation-sheet/?exam_term_id={term.id}&section_id={sec.id}')
        record("Exam Tabulation Sheet", tab_res.status_code == 200, f"Students in sheet: {tab_res.data.get('total_students')}")

        card_res = client.get(f'/api/v1/exams/marks/report-card/?student_id={student.id}&exam_term_id={term.id}')
        record("Student Report Card (GPA 5.0)", card_res.status_code == 200, f"GPA: {card_res.data.get('summary', {}).get('gpa')}")

    # 10. Test Finance & Payments
    fee_heads = client.get('/api/v1/finance/fee-heads/')
    record("Finance Fee Heads", fee_heads.status_code == 200, f"Count: {len(fee_heads.data.get('results', []))}")

    # Batch generate invoice
    fee_head = FeeHead.objects.first()
    if sec and fee_head:
        batch_inv_res = client.post('/api/v1/finance/invoices/batch-generate/', {
            'section_id': str(sec.id),
            'fee_head_id': str(fee_head.id),
            'title': 'Monthly Tuition Fee - November 2026',
            'month': 11,
            'year': 2026,
            'amount': '1500.00',
            'due_date': '2026-11-30'
        }, format='json')
        record("Finance Batch Invoices Generate", batch_inv_res.status_code in [200, 201], f"Generated: {batch_inv_res.data.get('count')}")

    invoices = client.get('/api/v1/finance/invoices/')
    record("Finance Invoices List", invoices.status_code == 200, f"Count: {len(invoices.data.get('results', []))}")

    first_inv = FeeInvoice.objects.filter(status='PENDING').first()
    if first_inv:
        pay_res = client.post(f'/api/v1/finance/invoices/{first_inv.id}/record-payment/', {
            'amount_paid': '1500.00',
            'payment_method': 'BKASH',
            'transaction_id': 'TRX-VERIFY-9988',
            'remarks': 'Paid via bKash online'
        }, format='json')
        record("Finance Payment Recording", pay_res.status_code == 200, f"Payment recorded: {pay_res.data.get('invoice_no')}")

    # 11. Test Notifications & Reports
    notices = client.get('/api/v1/notifications/notices/')
    record("Notifications Notices", notices.status_code == 200, f"Count: {len(notices.data.get('results', []))}")

    sms_res = client.post('/api/v1/notifications/sms-logs/send-sms/', {
        'recipient_phone': '01712345678',
        'message_body': 'সম্মানিত অভিভাবক, আগামী রবিবার বিদ্যালয় বন্ধ থাকিবে।'
    }, format='json')
    record("Unicode Bengali SMS Gateway", sms_res.status_code == 201, f"Status: {sms_res.data.get('status')}")

    reports_dash = client.get('/api/v1/reports/dashboard/')
    record("Reports Dashboard Analytics", reports_dash.status_code == 200, f"Metrics: {list(reports_dash.data.keys())}")

    # 12. Role Permission Enforcement Test
    # Student token attempting to create a Fee Head -> MUST FAIL WITH 403
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['Student']}")
    student_forbid = client.post('/api/v1/finance/fee-heads/', {'name': 'Unauthorized Fee', 'amount': 1000}, format='json')
    record("Security RBAC Check (Student -> Finance Write)", student_forbid.status_code == 403, f"HTTP {student_forbid.status_code} Forbidden enforced")

    # Parent token attempting to view all staff salaries -> MUST FAIL WITH 403
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['Parent']}")
    parent_forbid = client.post('/api/v1/staff/', {'name': 'Teacher', 'designation': 'SENIOR_TEACHER'}, format='json')
    record("Security RBAC Check (Parent -> Staff Write)", parent_forbid.status_code == 403, f"HTTP {parent_forbid.status_code} Forbidden enforced")

    # Teacher attempting to create school profile -> MUST FAIL WITH 403
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['Teacher']}")
    teacher_forbid = client.post('/api/v1/schools/', {'code': 'HACK', 'name_en': 'Fake School'}, format='json')
    record("Security RBAC Check (Teacher -> School Create)", teacher_forbid.status_code == 403, f"HTTP {teacher_forbid.status_code} Forbidden enforced")

    print("=====================================================================")
    total = len(results)
    passed = sum(1 for _, s, _ in results if s == "PASS")
    failed = total - passed
    print(f"VERIFICATION COMPLETED: {passed}/{total} Passed, {failed} Failed.")
    print("=====================================================================")
    return failed == 0

if __name__ == '__main__':
    success = run_comprehensive_endpoint_verification()
    sys.exit(0 if success else 1)
