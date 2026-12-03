from datetime import date
from decimal import Decimal
from django.db.models import Sum, Count, Q
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from apps.students.models import StudentProfile, StudentEnrollment
from apps.staff.models import StaffProfile
from apps.academics.models import ClassRoom, Section
from apps.attendance.models import StudentAttendance
from apps.finance.models import FeeInvoice, FeePayment
from apps.admissions.models import AdmissionApplication
from apps.notifications.models import Notice
from apps.exams.models import ExamTerm, MarkEntry
from apps.exams.grading import calculate_overall_gpa

class DashboardStatsView(APIView):
    """Unified multi-role dashboard statistics endpoint."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        school = user.school
        today = timezone.localdate()

        if user.is_superuser or user.role in ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'ACCOUNTANT']:
            return self._get_admin_dashboard(school, today)
        elif user.role == 'TEACHER':
            return self._get_teacher_dashboard(user, school, today)
        elif user.role == 'STUDENT':
            return self._get_student_dashboard(user, school, today)
        elif user.role == 'PARENT':
            return self._get_parent_dashboard(user, school, today)
        else:
            return Response({'message': 'Welcome to EduManage BD ERP'})

    def _get_admin_dashboard(self, school, today):
        student_qs = StudentProfile.objects.filter(is_deleted=False)
        staff_qs = StaffProfile.objects.filter(is_deleted=False)
        classroom_qs = ClassRoom.objects.filter(is_deleted=False)
        section_qs = Section.objects.filter(is_deleted=False)
        attendance_qs = StudentAttendance.objects.filter(date=today, is_deleted=False)
        invoice_qs = FeeInvoice.objects.filter(is_deleted=False)
        admission_qs = AdmissionApplication.objects.filter(is_deleted=False)
        payment_qs = FeePayment.objects.filter(is_deleted=False)

        if school:
            student_qs = student_qs.filter(school=school)
            staff_qs = staff_qs.filter(school=school)
            classroom_qs = classroom_qs.filter(school=school)
            section_qs = section_qs.filter(school=school)
            attendance_qs = attendance_qs.filter(school=school)
            invoice_qs = invoice_qs.filter(school=school)
            admission_qs = admission_qs.filter(school=school)
            payment_qs = payment_qs.filter(school=school)

        total_students = student_qs.filter(status='ACTIVE').count()
        total_staff = staff_qs.filter(status='ACTIVE').count()
        total_classes = classroom_qs.count()
        total_sections = section_qs.count()

        # Attendance stats today
        att_stats = attendance_qs.aggregate(
            present=Count('id', filter=Q(status='PRESENT')),
            absent=Count('id', filter=Q(status='ABSENT')),
            late=Count('id', filter=Q(status='LATE')),
            total=Count('id')
        )
        total_marked = att_stats['total'] or 0
        present_count = att_stats['present'] or 0
        att_rate = round((present_count / total_marked * 100), 1) if total_marked > 0 else 0.0

        # Financial stats
        total_billed = invoice_qs.aggregate(total=Sum('net_amount'))['total'] or Decimal('0.00')
        total_collected = payment_qs.aggregate(total=Sum('amount_paid'))['total'] or Decimal('0.00')
        total_due = max(Decimal('0.00'), total_billed - total_collected)

        # Pending admissions
        pending_admissions = admission_qs.filter(status='PENDING').count()

        return Response({
            'role': 'ADMIN',
            'overview': {
                'total_students': total_students,
                'total_teachers': total_staff,
                'total_classrooms': total_classes,
                'total_sections': total_sections,
            },
            'attendance_today': {
                'date': str(today),
                'total_marked': total_marked,
                'present': present_count,
                'absent': att_stats['absent'] or 0,
                'late': att_stats['late'] or 0,
                'attendance_rate': f"{att_rate}%"
            },
            'finance': {
                'currency': '৳',
                'total_billed': float(total_billed),
                'total_collected': float(total_collected),
                'total_due': float(total_due),
            },
            'admissions': {
                'pending_applications': pending_admissions
            }
        })

    def _get_teacher_dashboard(self, user, school, today):
        staff = getattr(user, 'staff_profile', None)
        homeroom_section = None
        if staff:
            homeroom = Section.objects.filter(class_teacher=staff, is_deleted=False).first()
            if homeroom:
                homeroom_section = {
                    'id': str(homeroom.id),
                    'name': homeroom.name,
                    'class_name': homeroom.classroom.name_en,
                    'student_count': homeroom.enrollments.filter(is_active=True).count()
                }

        recent_notices = list(Notice.objects.filter(
            is_published=True,
            target_role__in=['ALL', 'TEACHER']
        ).values('id', 'title', 'created_at')[:5])

        return Response({
            'role': 'TEACHER',
            'teacher_name': user.get_full_name,
            'designation': staff.get_designation_display() if staff else 'Teacher',
            'homeroom_section': homeroom_section,
            'recent_notices': recent_notices
        })

    def _get_student_dashboard(self, user, school, today):
        student = getattr(user, 'student_profile', None)
        if not student:
            return Response({'error': 'Student profile not found.'}, status=status.HTTP_404_NOT_FOUND)

        enrollment = student.enrollments.filter(is_active=True).select_related('section', 'section__classroom', 'academic_year').first()
        
        # Invoices and Dues
        invoices = FeeInvoice.objects.filter(student=student, is_deleted=False)
        inv_stats = invoices.aggregate(
            total=Sum('net_amount'),
            paid=Sum('paid_amount')
        )
        total_inv = inv_stats['total'] or Decimal('0.00')
        paid_inv = inv_stats['paid'] or Decimal('0.00')
        due = max(Decimal('0.00'), total_inv - paid_inv)

        # Recent Exam Result
        latest_term = ExamTerm.objects.filter(is_published=True).order_by('-start_date').first()
        exam_summary = None
        if latest_term:
            marks = list(MarkEntry.objects.filter(exam_term=latest_term, student=student, is_deleted=False).select_related('subject'))
            if marks:
                exam_summary = {
                    'exam_name': latest_term.name,
                    'summary': calculate_overall_gpa(marks)
                }

        recent_notices = list(Notice.objects.filter(
            is_published=True,
            target_role__in=['ALL', 'STUDENT']
        ).values('id', 'title', 'created_at')[:5])

        return Response({
            'role': 'STUDENT',
            'student_name': user.get_full_name,
            'admission_number': student.admission_number,
            'roll_number': enrollment.roll_number if enrollment else None,
            'class_name': enrollment.section.classroom.name_en if enrollment else None,
            'section_name': enrollment.section.name if enrollment else None,
            'finance': {
                'currency': '৳',
                'total_due': float(due),
                'status': 'CLEAR' if due == 0 else 'UNPAID'
            },
            'latest_result': exam_summary,
            'recent_notices': recent_notices
        })

    def _get_parent_dashboard(self, user, school, today):
        wards = StudentProfile.objects.filter(guardian_user=user, is_deleted=False).select_related('user')
        ward_list = []
        for ward in wards:
            enrollment = ward.enrollments.filter(is_active=True).first()
            ward_list.append({
                'student_id': str(ward.id),
                'name': ward.user.get_full_name,
                'admission_number': ward.admission_number,
                'class': enrollment.section.classroom.name_en if enrollment else '-',
                'section': enrollment.section.name if enrollment else '-',
                'roll': enrollment.roll_number if enrollment else '-'
            })

        return Response({
            'role': 'PARENT',
            'parent_name': user.get_full_name,
            'wards': ward_list
        })
