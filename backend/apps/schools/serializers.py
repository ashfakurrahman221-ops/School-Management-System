from rest_framework import serializers
from apps.schools.models import School

class SchoolSerializer(serializers.ModelSerializer):
    board_display = serializers.CharField(source='get_board_display', read_only=True)

    class Meta:
        model = School
        fields = [
            'id', 'code', 'name_en', 'name_bn', 'eiin_number',
            'board', 'board_display', 'established_year', 'email',
            'phone', 'address', 'logo', 'principal_signature',
            'currency_symbol', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
