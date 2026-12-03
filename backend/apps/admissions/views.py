import uuid
from django.db import transaction
from django.contrib.auth import get_user_model
from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from apps.admissions.models import AdmissionApplication
from apps.admissions.serializers import AdmissionApplicationSerializer, AdmissionEnrollSerializer
from apps.academics.models import Section
from apps.students.models import StudentProfile, StudentEnrollment
from apps.authentication.models import UserProfile
from apps.common.permissions import IsSchoolAdminOrTeacher

User = get_user_model()

class AdmissionApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = AdmissionApplicationSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'classroom', 'academic_year']
    search_fields = ['application_no', 'applicant_name_en', 'applicant_name_bn', 'guardian_phone', 'father_name_en']
    ordering_fields = ['created_at', 'applicant_name_en']

    def get_permissions(self):
        if self.action in ['create', 'track']:
            return [permissions.AllowAny()]
        return [IsSchoolAdminOrTeacher()]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return AdmissionApplication.objects.none()
        queryset = AdmissionApplication.objects.filter(is_deleted=False).select_related('school', 'classroom', 'academic_year', 'student')
        if not (user.is_superuser or user.role == 'SUPER_ADMIN'):
            queryset = queryset.filter(school=user.school)
        return queryset

    @action(detail=False, methods=['get'], permission_classes=[permissions.AllowAny], url_path='track')
    def track(self, request):
        """Public endpoint allowing parents to track their admission status by application_no and phone."""
        app_no = request.query_params.get('application_no')
        phone = request.query_params.get('phone')
        if not app_no or not phone:
            return Response(
                {'error': 'Both application_no and phone are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        application = AdmissionApplication.objects.filter(
            application_no=app_no,
            guardian_phone=phone,
            is_deleted=False
        ).first()
        if not application:
            return Response({'error': 'Application not found with given credentials.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(AdmissionApplicationSerializer(application).data)

    @action(detail=True, methods=['post'], permission_classes=[IsSchoolAdminOrTeacher], url_path='enroll')
    def enroll(self, request, pk=None):
        """1-Click Enrollment: Convert approved admission into official User + StudentProfile + Enrollment."""
        application = self.get_object()
        serializer = AdmissionEnrollSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            section = Section.objects.get(id=data['section_id'], school=application.school)
        except Section.DoesNotExist:
            return Response({'error': 'Section not found.'}, status=status.HTTP_400_BAD_REQUEST)

        # Check if roll number already taken in this section
        if StudentEnrollment.objects.filter(
            academic_year=application.academic_year,
            section=section,
            roll_number=data['roll_number'],
            is_active=True
        ).exists():
            return Response(
                {'error': f"Roll {data['roll_number']} is already enrolled in {section.name}."},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            # 1. Create username
            username = data.get('username') or f"std_{application.application_no.lower().replace('-', '_')}"
            password = data.get('password', 'Student@123')
            
            # 2. Create User
            user = User.objects.create_user(
                username=username,
                password=password,
                role='STUDENT',
                school=application.school,
                first_name=application.applicant_name_en,
                bangla_name=application.applicant_name_bn,
                phone=application.guardian_phone if not User.objects.filter(phone=application.guardian_phone).exists() else None
            )

            # 3. Create UserProfile
            UserProfile.objects.create(
                user=user,
                nid_or_birth_cert=application.birth_certificate_no,
                gender=application.gender,
                blood_group=application.blood_group,
                religion=application.religion,
                present_address=application.present_address,
                permanent_address=application.permanent_address,
                emergency_contact_name=application.father_name_en or application.mother_name_en,
                emergency_contact_phone=application.guardian_phone
            )

            # 4. Create StudentProfile
            admission_no = data.get('admission_number') or f"ADM-{application.academic_year.name[:4]}-{data['roll_number']:03d}"
            student_profile = StudentProfile.objects.create(
                school=application.school,
                user=user,
                admission_number=admission_no,
                father_name_en=application.father_name_en,
                father_name_bn=application.father_name_bn,
                father_occupation=application.father_occupation,
                mother_name_en=application.mother_name_en,
                mother_name_bn=application.mother_name_bn,
                status='ACTIVE'
            )

            # 5. Create Enrollment
            enrollment = StudentEnrollment.objects.create(
                school=application.school,
                student=student_profile,
                academic_year=application.academic_year,
                section=section,
                roll_number=data['roll_number'],
                is_active=True
            )

            # 6. Mark Application as Enrolled
            application.status = 'ENROLLED'
            application.student = student_profile
            application.save()

        return Response({
            'message': 'Student successfully enrolled!',
            'application_no': application.application_no,
            'admission_number': student_profile.admission_number,
            'roll_number': enrollment.roll_number,
            'username': user.username,
            'student_id': str(student_profile.id),
        }, status=status.HTTP_201_CREATED)
