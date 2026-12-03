from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.notifications.views import NoticeViewSet, SMSLogViewSet

router = DefaultRouter()
router.register(r'notices', NoticeViewSet, basename='notices')
router.register(r'sms-logs', SMSLogViewSet, basename='sms-logs')

urlpatterns = [
    path('', include(router.urls)),
]
