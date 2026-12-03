from rest_framework import serializers
from apps.staff.models import StaffProfile
from apps.authentication.serializers import UserSerializer

class StaffProfileSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)
    designation_display = serializers.CharField(source='get_designation_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    school_name = serializers.CharField(source='school.name_en', read_only=True)

    class Meta:
        model = StaffProfile
        fields = [
            'id', 'school', 'school_name', 'user', 'user_details',
            'employee_id', 'designation', 'designation_display',
            'department', 'qualification', 'joining_date', 'basic_salary',
            'status', 'status_display', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'school', 'created_at', 'updated_at']
