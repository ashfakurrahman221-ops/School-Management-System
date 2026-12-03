from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.students.views import StudentProfileViewSet, StudentEnrollmentViewSet

router = DefaultRouter()
router.register(r'profiles', StudentProfileViewSet, basename='student-profiles')
router.register(r'enrollments', StudentEnrollmentViewSet, basename='student-enrollments')

urlpatterns = [
    path('', include(router.urls)),
]
