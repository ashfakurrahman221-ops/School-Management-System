from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.academics.views import (
    AcademicYearViewSet,
    ClassRoomViewSet,
    SectionViewSet,
    SubjectViewSet
)

router = DefaultRouter()
router.register(r'years', AcademicYearViewSet, basename='academic-years')
router.register(r'classes', ClassRoomViewSet, basename='classrooms')
router.register(r'sections', SectionViewSet, basename='sections')
router.register(r'subjects', SubjectViewSet, basename='subjects')

urlpatterns = [
    path('', include(router.urls)),
]
