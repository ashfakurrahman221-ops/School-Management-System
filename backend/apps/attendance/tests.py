from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from apps.schools.models import School
from apps.academics.models import AcademicYear, ClassRoom, Section
from apps.students.models import StudentProfile, StudentEnrollment
from apps.attendance.models import StudentAttendance

User = get_user_model()

class AttendanceTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.school = School.objects.create(code='SCH-ATT', name_en='Barisal Zilla School')
        self.year = AcademicYear.objects.create(
            school=self.school, name='2026', start_date='2026-01-01', end_date='2026-12-31', is_current=True
        )
        self.classroom = ClassRoom.objects.create(school=self.school, grade_level=9, name_en='Class 9')
        self.section = Section.objects.create(school=self.school, classroom=self.classroom, name='Surma')
        
        self.teacher = User.objects.create_user(
            username='teacher1', password='TeacherPass123!', role='TEACHER', school=self.school
        )

        # Create 2 students
        self.u1 = User.objects.create_user(username='std1', password='p1', role='STUDENT', school=self.school, first_name='Akkas')
        self.s1 = StudentProfile.objects.create(school=self.school, user=self.u1, admission_number='ADM-001')
        StudentEnrollment.objects.create(school=self.school, student=self.s1, academic_year=self.year, section=self.section, roll_number=1)

        self.u2 = User.objects.create_user(username='std2', password='p2', role='STUDENT', school=self.school, first_name='Babul')
        self.s2 = StudentProfile.objects.create(school=self.school, user=self.u2, admission_number='ADM-002')
        StudentEnrollment.objects.create(school=self.school, student=self.s2, academic_year=self.year, section=self.section, roll_number=2)

    def test_bulk_attendance_and_sheet(self):
        self.client.force_authenticate(user=self.teacher)

        # 1. Bulk mark attendance for 2026-03-01
        res = self.client.post('/api/v1/attendance/records/bulk-mark/', {
            'section_id': str(self.section.id),
            'date': '2026-03-01',
            'records': [
                {'student_id': str(self.s1.id), 'status': 'PRESENT'},
                {'student_id': str(self.s2.id), 'status': 'ABSENT', 'remarks': 'Sick'}
            ]
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['total_students_marked'], 2)

        # 2. Check section sheet
        sheet_res = self.client.get(f'/api/v1/attendance/records/section-sheet/?section_id={self.section.id}&date=2026-03-01')
        self.assertEqual(sheet_res.status_code, status.HTTP_200_OK)
        self.assertEqual(sheet_res.data['total_students'], 2)
        students = sheet_res.data['students']
        self.assertEqual(students[0]['status'], 'PRESENT')
        self.assertEqual(students[1]['status'], 'ABSENT')
        self.assertEqual(students[1]['remarks'], 'Sick')

        # 3. Check summary
        sum_res = self.client.get(f'/api/v1/attendance/records/summary/?section_id={self.section.id}')
        self.assertEqual(sum_res.status_code, status.HTTP_200_OK)
        self.assertEqual(sum_res.data['present'], 1)
        self.assertEqual(sum_res.data['absent'], 1)
        self.assertEqual(sum_res.data['attendance_rate'], '50.0%')
