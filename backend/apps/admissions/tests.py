from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from apps.schools.models import School
from apps.academics.models import AcademicYear, ClassRoom, Section
from apps.admissions.models import AdmissionApplication
from apps.students.models import StudentProfile, StudentEnrollment

User = get_user_model()

class AdmissionTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.school = School.objects.create(code='SCH-01', name_en='Ideal School')
        self.academic_year = AcademicYear.objects.create(
            school=self.school,
            name='2026',
            start_date='2026-01-01',
            end_date='2026-12-31',
            is_current=True
        )
        self.classroom = ClassRoom.objects.create(
            school=self.school,
            grade_level=6,
            name_en='Class 6',
            name_bn='৬ষ্ঠ শ্রেণি'
        )
        self.section = Section.objects.create(
            school=self.school,
            classroom=self.classroom,
            name='Padma',
            shift='MORNING'
        )
        self.admin = User.objects.create_user(
            username='admin1',
            password='AdminPassword123!',
            role='SCHOOL_ADMIN',
            school=self.school
        )

    def test_public_application_submission_and_tracking(self):
        # 1. Public submission
        response = self.client.post('/api/v1/admissions/applications/', {
            'school': str(self.school.id),
            'academic_year': str(self.academic_year.id),
            'classroom': str(self.classroom.id),
            'applicant_name_en': 'Tanvir Ahmed',
            'applicant_name_bn': 'তানভীর আহমেদ',
            'gender': 'MALE',
            'date_of_birth': '2012-05-15',
            'father_name_en': 'Kamal Ahmed',
            'mother_name_en': 'Salma Begum',
            'guardian_phone': '01711002233',
            'present_address': 'Mirpur-10, Dhaka'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        app_no = response.data['application_no']
        self.assertTrue(app_no.startswith('ADM-'))

        # 2. Public tracking
        track_res = self.client.get(f'/api/v1/admissions/applications/track/?application_no={app_no}&phone=01711002233')
        self.assertEqual(track_res.status_code, status.HTTP_200_OK)
        self.assertEqual(track_res.data['applicant_name_en'], 'Tanvir Ahmed')
        self.assertEqual(track_res.data['status'], 'PENDING')

    def test_one_click_enrollment(self):
        app = AdmissionApplication.objects.create(
            school=self.school,
            academic_year=self.academic_year,
            classroom=self.classroom,
            applicant_name_en='Nusrat Jahan',
            date_of_birth='2012-02-10',
            father_name_en='Rafiqul Islam',
            mother_name_en='Nasima Akhter',
            guardian_phone='01812998877',
            present_address='Dhanmondi, Dhaka',
            status='APPROVED'
        )

        # Authenticate as School Admin
        self.client.force_authenticate(user=self.admin)

        enroll_res = self.client.post(f'/api/v1/admissions/applications/{app.id}/enroll/', {
            'section_id': str(self.section.id),
            'roll_number': 1
        })
        self.assertEqual(enroll_res.status_code, status.HTTP_201_CREATED)
        self.assertIn('student_id', enroll_res.data)

        # Verify StudentProfile and StudentEnrollment exist
        app.refresh_from_db()
        self.assertEqual(app.status, 'ENROLLED')
        self.assertIsNotNone(app.student)
        self.assertTrue(StudentEnrollment.objects.filter(section=self.section, roll_number=1).exists())
