from django.db import transaction
from django.db.models import Count, Q
from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from apps.attendance.models import StudentAttendance
from apps.attendance.serializers import (
    StudentAttendanceSerializer,
    BulkAttendanceSubmitSerializer
)
from apps.academics.models import Section
from apps.students.models import StudentEnrollment
from apps.common.permissions import IsSchoolAdminOrTeacher

class StudentAttendanceViewSet(viewsets.ModelViewSet):
    queryset = StudentAttendance.objects.all()
    serializer_class = StudentAttendanceSerializer
    permission_classes = [IsSchoolAdminOrTeacher]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['section', 'section__classroom', 'date', 'status', 'student']
    search_fields = ['student__admission_number', 'student__user__first_name', 'student__user__last_name']
    ordering_fields = ['date', 'student']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return StudentAttendance.objects.none()
        user = self.request.user
        queryset = StudentAttendance.objects.filter(is_deleted=False).select_related(
            'school', 'student', 'student__user', 'section', 'section__classroom'
        )
        if not (user.is_superuser or user.role == 'SUPER_ADMIN'):
            queryset = queryset.filter(school=user.school)
        return queryset

    @action(detail=False, methods=['post'], url_path='bulk-mark')
    def bulk_mark(self, request):
        """Batch submit daily roll call for an entire section."""
        serializer = BulkAttendanceSubmitSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        section_id = data['section_id']
        att_date = data['date']
        records = data['records']

        try:
            section = Section.objects.get(id=section_id, school=request.user.school)
        except Section.DoesNotExist:
            return Response({'error': 'Section not found.'}, status=status.HTTP_404_NOT_FOUND)

        created_count = 0
        updated_count = 0

        with transaction.atomic():
            for item in records:
                obj, created = StudentAttendance.objects.update_or_create(
                    school=request.user.school,
                    student_id=item['student_id'],
                    date=att_date,
                    defaults={
                        'section': section,
                        'status': item['status'],
                        'remarks': item.get('remarks', '')
                    }
                )
                if created:
                    created_count += 1
                else:
                    updated_count += 1

        return Response({
            'message': 'Attendance successfully recorded.',
            'section': section.name,
            'date': str(att_date),
            'created': created_count,
            'updated': updated_count,
            'total_students_marked': len(records)
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='section-sheet')
    def section_sheet(self, request):
        """Get roll call sheet with all enrolled students and their attendance status for a date."""
        section_id = request.query_params.get('section_id')
        att_date = request.query_params.get('date')

        if not section_id or not att_date:
            return Response({'error': 'Both section_id and date are required.'}, status=status.HTTP_400_BAD_REQUEST)

        enrollments = StudentEnrollment.objects.filter(
            section_id=section_id,
            is_active=True,
            is_deleted=False
        ).select_related('student', 'student__user').order_by('roll_number')

        attendances = {
            att.student_id: att
            for att in StudentAttendance.objects.filter(section_id=section_id, date=att_date, is_deleted=False)
        }

        sheet = []
        for enroll in enrollments:
            att = attendances.get(enroll.student.id)
            sheet.append({
                'student_id': str(enroll.student.id),
                'roll_number': enroll.roll_number,
                'name': enroll.student.user.get_full_name,
                'admission_number': enroll.student.admission_number,
                'status': att.status if att else 'PRESENT',
                'remarks': att.remarks if att else '',
                'marked': bool(att)
            })

        return Response({
            'section_id': section_id,
            'date': att_date,
            'total_students': len(sheet),
            'students': sheet
        })

    @action(detail=False, methods=['get'], url_path='summary')
    def summary(self, request):
        """Get attendance summary statistics."""
        section_id = request.query_params.get('section_id')
        date_from = request.query_params.get('from_date')
        date_to = request.query_params.get('to_date')

        queryset = self.get_queryset()
        if section_id:
            queryset = queryset.filter(section_id=section_id)
        if date_from:
            queryset = queryset.filter(date__gte=date_from)
        if date_to:
            queryset = queryset.filter(date__lte=date_to)

        stats = queryset.aggregate(
            total=Count('id'),
            present=Count('id', filter=Q(status='PRESENT')),
            absent=Count('id', filter=Q(status='ABSENT')),
            late=Count('id', filter=Q(status='LATE')),
            excused=Count('id', filter=Q(status='EXCUSED'))
        )
        total = stats['total'] or 0
        present = stats['present'] or 0
        percentage = round((present / total * 100), 2) if total > 0 else 0.0

        return Response({
            **stats,
            'attendance_rate': f"{percentage}%"
        })
