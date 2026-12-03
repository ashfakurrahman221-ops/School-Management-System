from decimal import Decimal
from django.db import transaction
from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from apps.exams.models import ExamTerm, MarkEntry
from apps.exams.grading import calculate_overall_gpa
from apps.exams.serializers import (
    ExamTermSerializer,
    MarkEntrySerializer,
    BatchMarkSubmitSerializer
)
from apps.academics.models import Section, Subject
from apps.students.models import StudentProfile, StudentEnrollment
from apps.common.permissions import IsSchoolAdminOrTeacher, IsAdminOrReadOnly

class ExamTermViewSet(viewsets.ModelViewSet):
    queryset = ExamTerm.objects.all()
    serializer_class = ExamTermSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ['academic_year', 'exam_type', 'is_published']
    search_fields = ['name']
    ordering_fields = ['start_date', 'name']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return ExamTerm.objects.none()
        user = self.request.user
        queryset = ExamTerm.objects.filter(is_deleted=False).select_related('school', 'academic_year')
        if not (user.is_superuser or user.role == 'SUPER_ADMIN'):
            queryset = queryset.filter(school=user.school)
        return queryset


class MarkEntryViewSet(viewsets.ModelViewSet):
    queryset = MarkEntry.objects.all()
    serializer_class = MarkEntrySerializer
    permission_classes = [IsSchoolAdminOrTeacher]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['exam_term', 'subject', 'student', 'is_passed', 'letter_grade']
    search_fields = ['student__admission_number', 'student__user__first_name', 'student__user__last_name', 'subject__name_en']
    ordering_fields = ['total_obtained', 'grade_point']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return MarkEntry.objects.none()
        user = self.request.user
        queryset = MarkEntry.objects.filter(is_deleted=False).select_related(
            'school', 'exam_term', 'student', 'student__user', 'subject'
        )
        if user.is_superuser or user.role == 'SUPER_ADMIN':
            return queryset
        if user.role in ['SCHOOL_ADMIN', 'TEACHER']:
            return queryset.filter(school=user.school)
        if user.role == 'STUDENT':
            return queryset.filter(student__user=user, exam_term__is_published=True)
        if user.role == 'PARENT':
            return queryset.filter(student__guardian_user=user, exam_term__is_published=True)
        return queryset.none()

    @action(detail=False, methods=['post'], url_path='batch-submit')
    def batch_submit(self, request):
        """Batch submit marks for all students in a section for a specific subject."""
        serializer = BatchMarkSubmitSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        exam_term_id = data['exam_term_id']
        subject_id = data['subject_id']
        records = data['records']

        try:
            exam_term = ExamTerm.objects.get(id=exam_term_id, school=request.user.school)
            subject = Subject.objects.get(id=subject_id, school=request.user.school)
        except (ExamTerm.DoesNotExist, Subject.DoesNotExist):
            return Response({'error': 'Exam Term or Subject not found.'}, status=status.HTTP_404_NOT_FOUND)

        saved_count = 0
        with transaction.atomic():
            for item in records:
                entry, _ = MarkEntry.objects.update_or_create(
                    school=request.user.school,
                    exam_term=exam_term,
                    student_id=item['student_id'],
                    subject=subject,
                    defaults={
                        'cq_score': item['cq_score'],
                        'mcq_score': item['mcq_score'],
                        'practical_score': item['practical_score'],
                        'remarks': item.get('remarks', '')
                    }
                )
                saved_count += 1

        return Response({
            'message': 'Marks submitted successfully.',
            'exam_term': exam_term.name,
            'subject': subject.name_en,
            'entries_saved': saved_count
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='tabulation-sheet')
    def tabulation_sheet(self, request):
        """Generate official Bangladesh Board Tabulation Sheet for a section in an examination."""
        exam_term_id = request.query_params.get('exam_term_id')
        section_id = request.query_params.get('section_id')

        if not exam_term_id or not section_id:
            return Response({'error': 'Both exam_term_id and section_id are required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            exam_term = ExamTerm.objects.get(id=exam_term_id, school=request.user.school)
            section = Section.objects.select_related('classroom').get(id=section_id, school=request.user.school)
        except (ExamTerm.DoesNotExist, Section.DoesNotExist):
            return Response({'error': 'Exam Term or Section not found.'}, status=status.HTTP_404_NOT_FOUND)

        subjects = list(Subject.objects.filter(classroom=section.classroom, is_deleted=False).order_by('code'))
        enrollments = list(StudentEnrollment.objects.filter(
            section=section,
            academic_year=exam_term.academic_year,
            is_active=True,
            is_deleted=False
        ).select_related('student', 'student__user').order_by('roll_number'))

        # Fetch all marks for this exam and section
        marks = MarkEntry.objects.filter(
            exam_term=exam_term,
            student__in=[e.student for e in enrollments],
            is_deleted=False
        ).select_related('student', 'subject')

        marks_map = {}
        for m in marks:
            if m.student_id not in marks_map:
                marks_map[m.student_id] = {}
            marks_map[m.student_id][m.subject_id] = m

        tabulation_rows = []
        for enroll in enrollments:
            student = enroll.student
            std_marks = marks_map.get(student.id, {})
            student_mark_entries = list(std_marks.values())

            gpa_summary = calculate_overall_gpa(student_mark_entries)

            subject_results = []
            for sub in subjects:
                m = std_marks.get(sub.id)
                subject_results.append({
                    'subject_id': str(sub.id),
                    'code': sub.code,
                    'name': sub.name_en,
                    'cq': float(m.cq_score) if m else 0.0,
                    'mcq': float(m.mcq_score) if m else 0.0,
                    'practical': float(m.practical_score) if m else 0.0,
                    'total': float(m.total_obtained) if m else 0.0,
                    'grade': m.letter_grade if m else '-',
                    'point': float(m.grade_point) if m else 0.0,
                    'passed': m.is_passed if m else False
                })

            tabulation_rows.append({
                'student_id': str(student.id),
                'roll_number': enroll.roll_number,
                'name': student.user.get_full_name,
                'admission_number': student.admission_number,
                'subjects': subject_results,
                'total_marks': gpa_summary['total_obtained'],
                'gpa': gpa_summary['gpa'],
                'letter_grade': gpa_summary['letter_grade'],
                'is_passed': gpa_summary['is_passed'],
                'failed_subjects': gpa_summary['failed_subject_count']
            })

        # Calculate merit positions (sort by passed first, then highest GPA, then highest total marks)
        tabulation_rows.sort(
            key=lambda x: (x['is_passed'], x['gpa'], x['total_marks']),
            reverse=True
        )

        for rank, row in enumerate(tabulation_rows, start=1):
            row['merit_position'] = rank if row['is_passed'] else '-'

        # Re-sort by roll number for standard presentation
        tabulation_rows.sort(key=lambda x: x['roll_number'])

        return Response({
            'exam_term': {
                'id': str(exam_term.id),
                'name': exam_term.name,
                'type': exam_term.get_exam_type_display(),
                'year': exam_term.academic_year.name
            },
            'section': {
                'id': str(section.id),
                'name': section.name,
                'class_name': section.classroom.name_en,
                'shift': section.get_shift_display()
            },
            'subjects': [{'id': str(s.id), 'code': s.code, 'name': s.name_en} for s in subjects],
            'total_students': len(tabulation_rows),
            'tabulation': tabulation_rows
        })

    @action(detail=False, methods=['get'], url_path='report-card')
    def report_card(self, request):
        """Generate detailed individual report card / marksheet for a student."""
        exam_term_id = request.query_params.get('exam_term_id')
        student_id = request.query_params.get('student_id')

        if not exam_term_id or not student_id:
            return Response({'error': 'Both exam_term_id and student_id are required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            exam_term = ExamTerm.objects.get(id=exam_term_id)
            student = StudentProfile.objects.select_related('user', 'school').get(id=student_id)
        except (ExamTerm.DoesNotExist, StudentProfile.DoesNotExist):
            return Response({'error': 'Exam Term or Student not found.'}, status=status.HTTP_404_NOT_FOUND)

        enrollment = StudentEnrollment.objects.filter(
            student=student,
            academic_year=exam_term.academic_year,
            is_active=True
        ).select_related('section', 'section__classroom').first()

        mark_entries = list(MarkEntry.objects.filter(
            exam_term=exam_term,
            student=student,
            is_deleted=False
        ).select_related('subject').order_by('subject__code'))

        gpa_summary = calculate_overall_gpa(mark_entries)

        subject_details = []
        for m in mark_entries:
            subject_details.append({
                'code': m.subject.code,
                'subject_name': m.subject.name_en,
                'subject_name_bn': m.subject.name_bn,
                'total_marks': m.subject.total_marks,
                'cq': float(m.cq_score),
                'mcq': float(m.mcq_score),
                'practical': float(m.practical_score),
                'obtained': float(m.total_obtained),
                'letter_grade': m.letter_grade,
                'grade_point': float(m.grade_point),
                'is_passed': m.is_passed,
                'remarks': m.remarks
            })

        return Response({
            'school': {
                'name_en': student.school.name_en,
                'name_bn': student.school.name_bn,
                'eiin': student.school.eiin_number,
                'board': student.school.get_board_display(),
                'address': student.school.address,
            },
            'exam': {
                'name': exam_term.name,
                'year': exam_term.academic_year.name,
            },
            'student': {
                'id': str(student.id),
                'name': student.user.get_full_name,
                'bangla_name': student.user.bangla_name,
                'admission_number': student.admission_number,
                'class_name': enrollment.section.classroom.name_en if enrollment else '-',
                'section_name': enrollment.section.name if enrollment else '-',
                'roll_number': enrollment.roll_number if enrollment else '-',
                'father_name': student.father_name_en,
                'mother_name': student.mother_name_en,
            },
            'results': subject_details,
            'summary': gpa_summary
        })
