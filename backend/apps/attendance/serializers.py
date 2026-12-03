from rest_framework import serializers
from apps.attendance.models import StudentAttendance

class StudentAttendanceSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.user.get_full_name', read_only=True)
    admission_number = serializers.CharField(source='student.admission_number', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    section_name = serializers.CharField(source='section.name', read_only=True)
    classroom_name = serializers.CharField(source='section.classroom.name_en', read_only=True)

    class Meta:
        model = StudentAttendance
        fields = [
            'id', 'school', 'student', 'student_name', 'admission_number',
            'section', 'section_name', 'classroom_name', 'date',
            'status', 'status_display', 'entry_time', 'remarks', 'sms_sent',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'sms_sent', 'created_at', 'updated_at']


class BulkAttendanceItemSerializer(serializers.Serializer):
    student_id = serializers.UUIDField(required=True)
    status = serializers.ChoiceField(choices=StudentAttendance.STATUS_CHOICES, default='PRESENT')
    remarks = serializers.CharField(required=False, allow_blank=True, default='')


class BulkAttendanceSubmitSerializer(serializers.Serializer):
    section_id = serializers.UUIDField(required=True)
    date = serializers.DateField(required=True)
    records = BulkAttendanceItemSerializer(many=True, required=True)
