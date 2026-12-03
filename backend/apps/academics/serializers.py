from rest_framework import serializers
from apps.academics.models import AcademicYear, ClassRoom, Section, Subject

class AcademicYearSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicYear
        fields = ['id', 'school', 'name', 'start_date', 'end_date', 'is_current', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class ClassRoomSerializer(serializers.ModelSerializer):
    stage_display = serializers.CharField(source='get_stage_display', read_only=True)
    section_count = serializers.IntegerField(source='sections.count', read_only=True)
    subject_count = serializers.IntegerField(source='subjects.count', read_only=True)

    class Meta:
        model = ClassRoom
        fields = [
            'id', 'school', 'grade_level', 'name_en', 'name_bn',
            'stage', 'stage_display', 'section_count', 'subject_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class SectionSerializer(serializers.ModelSerializer):
    classroom_name = serializers.CharField(source='classroom.name_en', read_only=True)
    shift_display = serializers.CharField(source='get_shift_display', read_only=True)
    medium_display = serializers.CharField(source='get_medium_display', read_only=True)
    academic_group_display = serializers.CharField(source='get_academic_group_display', read_only=True)
    class_teacher_name = serializers.CharField(source='class_teacher.user.get_full_name', read_only=True)
    enrolled_students_count = serializers.SerializerMethodField()

    class Meta:
        model = Section
        fields = [
            'id', 'school', 'classroom', 'classroom_name', 'name',
            'shift', 'shift_display', 'medium', 'medium_display',
            'academic_group', 'academic_group_display', 'room_number',
            'capacity', 'class_teacher', 'class_teacher_name',
            'enrolled_students_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_enrolled_students_count(self, obj):
        return obj.enrollments.filter(is_active=True).count() if hasattr(obj, 'enrollments') else 0


class SubjectSerializer(serializers.ModelSerializer):
    classroom_name = serializers.CharField(source='classroom.name_en', read_only=True)
    academic_group_display = serializers.CharField(source='get_academic_group_display', read_only=True)

    class Meta:
        model = Subject
        fields = [
            'id', 'school', 'classroom', 'classroom_name', 'code',
            'name_en', 'name_bn', 'academic_group', 'academic_group_display',
            'total_marks', 'has_practical', 'cq_marks', 'mcq_marks',
            'practical_marks', 'pass_marks', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
