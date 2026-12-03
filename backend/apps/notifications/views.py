from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from apps.notifications.models import Notice, SMSLog
from apps.notifications.sms_gateway import BangladeshSMSGateway
from apps.notifications.serializers import (
    NoticeSerializer,
    SMSLogSerializer,
    SendCustomSMSSerializer
)
from apps.common.permissions import IsSchoolAdmin, IsAdminOrReadOnly

class NoticeViewSet(viewsets.ModelViewSet):
    queryset = Notice.objects.all()
    serializer_class = NoticeSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['target_role', 'is_published']
    search_fields = ['title', 'content']
    ordering_fields = ['created_at']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Notice.objects.none()
        user = self.request.user
        queryset = Notice.objects.filter(is_deleted=False)
        if not (user.is_superuser or user.role == 'SUPER_ADMIN'):
            queryset = queryset.filter(school=user.school)
        
        # Non-admins only see published notices matching their role or ALL
        if not (user.is_superuser or user.role in ['SUPER_ADMIN', 'SCHOOL_ADMIN']):
            queryset = queryset.filter(is_published=True)
            if user.role == 'STUDENT':
                queryset = queryset.filter(target_role__in=['ALL', 'STUDENT'])
            elif user.role == 'TEACHER':
                queryset = queryset.filter(target_role__in=['ALL', 'TEACHER'])
            elif user.role == 'PARENT':
                queryset = queryset.filter(target_role__in=['ALL', 'PARENT'])

        return queryset

    def perform_create(self, serializer):
        user = self.request.user
        school = user.school if (user.is_authenticated and user.school) else serializer.validated_data.get('school')
        serializer.save(school=school)


class SMSLogViewSet(viewsets.ModelViewSet):
    queryset = SMSLog.objects.all()
    serializer_class = SMSLogSerializer
    permission_classes = [IsSchoolAdmin]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['sms_type', 'status']
    search_fields = ['recipient_phone', 'message_body']
    ordering_fields = ['sent_at']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return SMSLog.objects.none()
        user = self.request.user
        queryset = SMSLog.objects.filter(is_deleted=False).select_related('school', 'recipient_user')
        if not (user.is_superuser or user.role == 'SUPER_ADMIN'):
            queryset = queryset.filter(school=user.school)
        return queryset

    def perform_create(self, serializer):
        user = self.request.user
        school = user.school if (user.is_authenticated and user.school) else serializer.validated_data.get('school')
        serializer.save(school=school)

    @action(detail=False, methods=['post'], url_path='send-sms')
    def send_sms(self, request):
        """Dispatch instant SMS via Bangladesh SMS Gateway and log result."""
        serializer = SendCustomSMSSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        phone = data['recipient_phone']
        body = data['message_body']
        sms_type = data['sms_type']

        # Call gateway
        gateway_result = BangladeshSMSGateway.send_sms(phone, body)
        sms_status = gateway_result.get('status', 'SENT')

        log = SMSLog.objects.create(
            school=request.user.school,
            recipient_phone=phone,
            sms_type=sms_type,
            message_body=body,
            gateway_response=gateway_result,
            status=sms_status
        )

        return Response(SMSLogSerializer(log).data, status=status.HTTP_201_CREATED)
