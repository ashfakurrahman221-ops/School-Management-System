from rest_framework import serializers
from apps.students.models import StudentProfile, StudentEnrollment
from apps.authentication.serializers import UserSerializer
from apps.academics.serializers import SectionSerializer, AcademicYearSerializer

class StudentEnrollmentSerializer(serializers.ModelSerializer):
    section_name = serializers.CharField(source='section.name', read_only=True)
    classroom_name = serializers.CharField(source='section.classroom.name_en', read_only=True)
    academic_year_name = serializers.CharField(source='academic_year.name', read_only=True)

    class Meta:
        model = StudentEnrollment
        fields = [
            'id', 'school', 'student', 'academic_year', 'academic_year_name',
            'section', 'section_name', 'classroom_name', 'roll_number',
            'enrolled_date', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'school', 'created_at', 'updated_at']


class StudentProfileSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    current_enrollment = serializers.SerializerMethodField()
    school_name = serializers.CharField(source='school.name_en', read_only=True)

    class Meta:
        model = StudentProfile
        fields = [
            'id', 'school', 'school_name', 'user', 'user_details',
            'admission_number', 'board_registration_no',
            'father_name_en', 'father_name_bn', 'father_occupation',
            'mother_name_en', 'mother_name_bn', 'mother_occupation',
            'guardian_user', 'status', 'status_display',
            'current_enrollment', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'school', 'created_at', 'updated_at']

    def get_current_enrollment(self, obj):
        enrollment = obj.enrollments.filter(is_active=True).select_related('section', 'section__classroom', 'academic_year').first()
        if enrollment:
            return StudentEnrollmentSerializer(enrollment).data
        return None
