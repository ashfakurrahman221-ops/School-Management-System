from rest_framework import serializers
from apps.exams.models import ExamTerm, MarkEntry

class ExamTermSerializer(serializers.ModelSerializer):
    academic_year_name = serializers.CharField(source='academic_year.name', read_only=True)
    exam_type_display = serializers.CharField(source='get_exam_type_display', read_only=True)

    class Meta:
        model = ExamTerm
        fields = [
            'id', 'school', 'academic_year', 'academic_year_name',
            'name', 'exam_type', 'exam_type_display',
            'start_date', 'end_date', 'is_published',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class MarkEntrySerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.user.get_full_name', read_only=True)
    admission_number = serializers.CharField(source='student.admission_number', read_only=True)
    subject_name = serializers.CharField(source='subject.name_en', read_only=True)
    subject_code = serializers.CharField(source='subject.code', read_only=True)
    exam_term_name = serializers.CharField(source='exam_term.name', read_only=True)

    class Meta:
        model = MarkEntry
        fields = [
            'id', 'school', 'exam_term', 'exam_term_name', 'student', 'student_name',
            'admission_number', 'subject', 'subject_name', 'subject_code',
            'cq_score', 'mcq_score', 'practical_score', 'total_obtained',
            'letter_grade', 'grade_point', 'is_passed', 'remarks',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'total_obtained', 'letter_grade', 'grade_point', 'is_passed', 'created_at', 'updated_at']


class BatchMarkItemSerializer(serializers.Serializer):
    student_id = serializers.UUIDField(required=True)
    cq_score = serializers.DecimalField(max_digits=5, decimal_places=2, default=0.00)
    mcq_score = serializers.DecimalField(max_digits=5, decimal_places=2, default=0.00)
    practical_score = serializers.DecimalField(max_digits=5, decimal_places=2, default=0.00)
    remarks = serializers.CharField(required=False, allow_blank=True, default='')


class BatchMarkSubmitSerializer(serializers.Serializer):
    exam_term_id = serializers.UUIDField(required=True)
    subject_id = serializers.UUIDField(required=True)
    records = BatchMarkItemSerializer(many=True, required=True)
