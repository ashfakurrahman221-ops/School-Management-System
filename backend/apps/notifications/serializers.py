from rest_framework import serializers
from apps.notifications.models import Notice, SMSLog

class NoticeSerializer(serializers.ModelSerializer):
    target_role_display = serializers.CharField(source='get_target_role_display', read_only=True)

    class Meta:
        model = Notice
        fields = [
            'id', 'school', 'title', 'content', 'target_role',
            'target_role_display', 'attachment', 'is_published',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'school', 'created_at', 'updated_at']


class SMSLogSerializer(serializers.ModelSerializer):
    sms_type_display = serializers.CharField(source='get_sms_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = SMSLog
        fields = [
            'id', 'school', 'recipient_phone', 'recipient_user',
            'sms_type', 'sms_type_display', 'message_body',
            'gateway_response', 'status', 'status_display',
            'sent_at', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'gateway_response', 'status', 'sent_at', 'created_at', 'updated_at']


class SendCustomSMSSerializer(serializers.Serializer):
    recipient_phone = serializers.CharField(required=True)
    message_body = serializers.CharField(required=True)
    sms_type = serializers.ChoiceField(choices=SMSLog.TYPE_CHOICES, default='GENERAL_NOTICE')
