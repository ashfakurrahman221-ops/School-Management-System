from rest_framework import serializers
from apps.admissions.models import AdmissionApplication

class AdmissionApplicationSerializer(serializers.ModelSerializer):
    classroom_name = serializers.CharField(source='classroom.name_en', read_only=True)
    academic_year_name = serializers.CharField(source='academic_year.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = AdmissionApplication
        fields = [
            'id', 'school', 'application_no', 'academic_year', 'academic_year_name',
            'classroom', 'classroom_name', 'applicant_name_en', 'applicant_name_bn',
            'gender', 'date_of_birth', 'birth_certificate_no', 'religion', 'blood_group',
            'father_name_en', 'father_name_bn', 'father_phone', 'father_occupation',
            'mother_name_en', 'mother_name_bn', 'mother_phone', 'guardian_phone',
            'present_address', 'permanent_address', 'previous_school_name',
            'previous_class', 'previous_gpa', 'status', 'status_display',
            'admin_notes', 'student', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'application_no', 'status', 'admin_notes', 'student', 'created_at', 'updated_at']


class AdmissionEnrollSerializer(serializers.Serializer):
    section_id = serializers.UUIDField(required=True)
    roll_number = serializers.IntegerField(required=True)
    admission_number = serializers.CharField(required=False)
    username = serializers.CharField(required=False)
    password = serializers.CharField(required=False, default="Student@123")
