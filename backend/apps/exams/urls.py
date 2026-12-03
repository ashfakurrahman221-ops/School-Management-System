from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.exams.views import ExamTermViewSet, MarkEntryViewSet

router = DefaultRouter()
router.register(r'terms', ExamTermViewSet, basename='exam-terms')
router.register(r'marks', MarkEntryViewSet, basename='marks-entries')

urlpatterns = [
    path('', include(router.urls)),
]
