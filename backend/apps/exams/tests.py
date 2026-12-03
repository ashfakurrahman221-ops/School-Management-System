from decimal import Decimal
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from apps.schools.models import School
from apps.academics.models import AcademicYear, ClassRoom, Section, Subject
from apps.students.models import StudentProfile, StudentEnrollment
from apps.exams.models import ExamTerm, MarkEntry
from apps.exams.grading import calculate_bangladesh_grade, calculate_overall_gpa

User = get_user_model()

class ExamAndGradingTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.school = School.objects.create(code='SCH-EXAM', name_en='Rajshahi Collegiate School')
        self.year = AcademicYear.objects.create(
            school=self.school, name='2026', start_date='2026-01-01', end_date='2026-12-31', is_current=True
        )
        self.classroom = ClassRoom.objects.create(school=self.school, grade_level=10, name_en='Class 10')
        self.section = Section.objects.create(school=self.school, classroom=self.classroom, name='Padma')

        self.sub_bangla = Subject.objects.create(
            school=self.school, classroom=self.classroom, code='101', name_en='Bangla 1st', total_marks=100
        )
        self.sub_math = Subject.objects.create(
            school=self.school, classroom=self.classroom, code='109', name_en='General Mathematics', total_marks=100
        )

        self.exam_term = ExamTerm.objects.create(
            school=self.school, academic_year=self.year, name='Annual Exam 2026',
            start_date='2026-11-15', end_date='2026-11-30', is_published=True
        )

        self.admin = User.objects.create_user(
            username='admin_exam', password='ExamAdminPass123!', role='SCHOOL_ADMIN', school=self.school
        )

        # Student
        self.u1 = User.objects.create_user(username='std_exam', password='p', role='STUDENT', school=self.school, first_name='Shafiq')
        self.s1 = StudentProfile.objects.create(school=self.school, user=self.u1, admission_number='ADM-1001')
        StudentEnrollment.objects.create(school=self.school, student=self.s1, academic_year=self.year, section=self.section, roll_number=1)

    def test_bangladesh_grading_scale(self):
        # 85 marks out of 100 -> A+ (5.00)
        grade, gp, passed = calculate_bangladesh_grade(85, 100)
        self.assertEqual(grade, 'A+')
        self.assertEqual(gp, Decimal('5.00'))
        self.assertTrue(passed)

        # 72 marks out of 100 -> A (4.00)
        grade, gp, passed = calculate_bangladesh_grade(72, 100)
        self.assertEqual(grade, 'A')
        self.assertEqual(gp, Decimal('4.00'))
        self.assertTrue(passed)

        # 31 marks out of 100 -> F (0.00)
        grade, gp, passed = calculate_bangladesh_grade(31, 100)
        self.assertEqual(grade, 'F')
        self.assertEqual(gp, Decimal('0.00'))
        self.assertFalse(passed)

    def test_batch_mark_submit_and_tabulation_sheet(self):
        self.client.force_authenticate(user=self.admin)

        # Submit Bangla marks: CQ 55, MCQ 28 = 83 -> A+ (5.00)
        res1 = self.client.post('/api/v1/exams/marks/batch-submit/', {
            'exam_term_id': str(self.exam_term.id),
            'subject_id': str(self.sub_bangla.id),
            'records': [
                {'student_id': str(self.s1.id), 'cq_score': '55.00', 'mcq_score': '28.00'}
            ]
        }, format='json')
        self.assertEqual(res1.status_code, status.HTTP_200_OK)

        # Submit Math marks: CQ 45, MCQ 25 = 70 -> A (4.00)
        res2 = self.client.post('/api/v1/exams/marks/batch-submit/', {
            'exam_term_id': str(self.exam_term.id),
            'subject_id': str(self.sub_math.id),
            'records': [
                {'student_id': str(self.s1.id), 'cq_score': '45.00', 'mcq_score': '25.00'}
            ]
        }, format='json')
        self.assertEqual(res2.status_code, status.HTTP_200_OK)

        # Tabulation sheet
        tab_res = self.client.get(f'/api/v1/exams/marks/tabulation-sheet/?exam_term_id={self.exam_term.id}&section_id={self.section.id}')
        self.assertEqual(tab_res.status_code, status.HTTP_200_OK)
        tab_data = tab_res.data['tabulation']
        self.assertEqual(len(tab_data), 1)
        row = tab_data[0]
        self.assertEqual(row['total_marks'], 153.0)
        # Average GP of (5.00 + 4.00) / 2 = 4.50 -> Grade A
        self.assertEqual(row['gpa'], 4.50)
        self.assertEqual(row['letter_grade'], 'A')
        self.assertTrue(row['is_passed'])
        self.assertEqual(row['merit_position'], 1)

        # Individual Report Card
        card_res = self.client.get(f'/api/v1/exams/marks/report-card/?exam_term_id={self.exam_term.id}&student_id={self.s1.id}')
        self.assertEqual(card_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(card_res.data['results']), 2)
        self.assertEqual(card_res.data['summary']['gpa'], 4.50)
