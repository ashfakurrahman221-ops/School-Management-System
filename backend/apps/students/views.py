import uuid
from django.db import transaction
from django.utils import timezone
from django.contrib.auth import get_user_model
from rest_framework import viewsets, permissions, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from apps.students.models import StudentProfile, StudentEnrollment
from apps.students.serializers import StudentProfileSerializer, StudentEnrollmentSerializer
from apps.authentication.models import UserProfile
from apps.academics.models import Section, AcademicYear
from apps.common.permissions import IsAdminOrReadOnly, IsSchoolAdminOrTeacher

User = get_user_model()

class StudentProfileViewSet(viewsets.ModelViewSet):
    queryset = StudentProfile.objects.all()
    serializer_class = StudentProfileSerializer
    permission_classes = [IsSchoolAdminOrTeacher]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'enrollments__section', 'enrollments__section__classroom', 'enrollments__academic_year']
    search_fields = [
        'admission_number', 'board_registration_no',
        'user__first_name', 'user__last_name', 'user__bangla_name',
        'user__phone', 'father_name_en', 'father_name_bn', 'mother_name_en'
    ]
    ordering_fields = ['admission_number', 'user__first_name']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return StudentProfile.objects.none()
        user = self.request.user
        queryset = StudentProfile.objects.filter(is_deleted=False).select_related(
            'school', 'user', 'user__profile', 'guardian_user'
        ).prefetch_related('enrollments', 'enrollments__section', 'enrollments__academic_year')
        
        if user.is_superuser or user.role == 'SUPER_ADMIN':
            return queryset
        if user.role in ['SCHOOL_ADMIN', 'TEACHER', 'ACCOUNTANT']:
            return queryset.filter(school=user.school)
        if user.role == 'STUDENT':
            return queryset.filter(user=user)
        if user.role == 'PARENT':
            return queryset.filter(guardian_user=user)
        return queryset.none()

    def perform_create(self, serializer):
        user = self.request.user
        school = user.school if (user.is_authenticated and user.school) else serializer.validated_data.get('school')
        serializer.save(school=school)

    @action(detail=False, methods=['post'], url_path='direct-enroll')
    def direct_enroll(self, request):
        """Atomic 1-Step Student Registration: Creates User, Profile, and Class Enrollment in one transaction."""
        data = request.data
        username = (data.get('username') or '').strip()
        password = data.get('password') or 'Student@123'
        full_name = (data.get('first_name') or '').strip()
        bangla_name = (data.get('bangla_name') or '').strip()
        phone = data.get('phone') or data.get('guardian_phone') or None
        admission_number = (data.get('admission_number') or f"ADM-{timezone.now().year}-{uuid.uuid4().hex[:4].upper()}").strip()
        father_name = (data.get('father_name_en') or '').strip()
        mother_name = (data.get('mother_name_en') or '').strip()
        gender = data.get('gender', 'MALE')
        blood_group = data.get('blood_group', 'A+')
        section_id = data.get('section_id')
        roll_number = int(data.get('roll_number') or 1)

        if not username:
            return Response({'error': 'Username is required.'}, status=status.HTTP_400_BAD_REQUEST)
        if not full_name:
            return Response({'error': 'Full Name (English) is required.'}, status=status.HTTP_400_BAD_REQUEST)

        school = request.user.school
        if not school:
            return Response({'error': 'Active school context not found for user.'}, status=status.HTTP_400_BAD_REQUEST)

        # Split full name into first_name and last_name
        name_parts = full_name.split(' ', 1)
        first_name = name_parts[0]
        last_name = name_parts[1] if len(name_parts) > 1 else ''

        # Check existing user
        if User.objects.filter(username=username).exists():
            return Response({'error': f"User with username '{username}' already exists. Please choose a different username."}, status=status.HTTP_400_BAD_REQUEST)

        # Check existing admission number
        if StudentProfile.objects.filter(school=school, admission_number=admission_number).exists():
            return Response({'error': f"Admission ID '{admission_number}' is already registered in this school."}, status=status.HTTP_400_BAD_REQUEST)

        # Validate section if provided
        section = None
        if section_id:
            try:
                section = Section.objects.get(id=section_id, school=school)
            except Section.DoesNotExist:
                return Response({'error': 'Selected Section not found.'}, status=status.HTTP_404_NOT_FOUND)

        with transaction.atomic():
            # 1. Create User
            user = User.objects.create_user(
                username=username,
                password=password,
                email=data.get('email') or None,
                phone=phone,
                role='STUDENT',
                school=school,
                first_name=first_name,
                last_name=last_name,
                bangla_name=bangla_name
            )
            # Create UserProfile
            UserProfile.objects.create(
                user=user,
                gender=gender,
                blood_group=blood_group,
                emergency_contact_phone=data.get('guardian_phone', '')
            )

            # 2. Create StudentProfile
            student = StudentProfile.objects.create(
                school=school,
                user=user,
                admission_number=admission_number,
                father_name_en=father_name,
                mother_name_en=mother_name,
                status='ACTIVE'
            )

            # 3. Create StudentEnrollment
            if section:
                current_year = AcademicYear.objects.filter(school=school, is_current=True).first()
                if not current_year:
                    current_year = AcademicYear.objects.filter(school=school).order_by('-start_date').first()

                if current_year:
                    StudentEnrollment.objects.create(
                        school=school,
                        student=student,
                        academic_year=current_year,
                        section=section,
                        roll_number=roll_number,
                        is_active=True
                    )

        serializer = StudentProfileSerializer(student)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class StudentEnrollmentViewSet(viewsets.ModelViewSet):
    queryset = StudentEnrollment.objects.all()
    serializer_class = StudentEnrollmentSerializer
    permission_classes = [IsSchoolAdminOrTeacher]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['academic_year', 'section', 'is_active']
    search_fields = ['student__admission_number', 'student__user__first_name', 'student__user__last_name', 'roll_number']
    ordering_fields = ['roll_number', 'enrolled_date']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return StudentEnrollment.objects.none()
        user = self.request.user
        queryset = StudentEnrollment.objects.filter(is_deleted=False).select_related(
            'student', 'student__user', 'section', 'section__classroom', 'academic_year'
        )
        if not (user.is_superuser or user.role == 'SUPER_ADMIN'):
            queryset = queryset.filter(school=user.school)
        return queryset

    def perform_create(self, serializer):
        user = self.request.user
        school = user.school if (user.is_authenticated and user.school) else serializer.validated_data.get('school')
        serializer.save(school=school)
