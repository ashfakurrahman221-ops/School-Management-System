from rest_framework import viewsets, permissions, filters
from django_filters.rest_framework import DjangoFilterBackend
from apps.academics.models import AcademicYear, ClassRoom, Section, Subject
from apps.academics.serializers import (
    AcademicYearSerializer,
    ClassRoomSerializer,
    SectionSerializer,
    SubjectSerializer
)
from apps.common.permissions import IsAdminOrReadOnly

class AcademicYearViewSet(viewsets.ModelViewSet):
    queryset = AcademicYear.objects.all()
    serializer_class = AcademicYearSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ['is_current']
    ordering_fields = ['start_date', 'name']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return AcademicYear.objects.none()
        user = self.request.user
        queryset = AcademicYear.objects.filter(is_deleted=False)
        if not (user.is_superuser or user.role == 'SUPER_ADMIN'):
            queryset = queryset.filter(school=user.school)
        return queryset


class ClassRoomViewSet(viewsets.ModelViewSet):
    queryset = ClassRoom.objects.all()
    serializer_class = ClassRoomSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ['grade_level', 'stage']
    search_fields = ['name_en', 'name_bn']
    ordering_fields = ['grade_level']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return ClassRoom.objects.none()
        user = self.request.user
        queryset = ClassRoom.objects.filter(is_deleted=False)
        if not (user.is_superuser or user.role == 'SUPER_ADMIN'):
            queryset = queryset.filter(school=user.school)
        return queryset


class SectionViewSet(viewsets.ModelViewSet):
    queryset = Section.objects.all()
    serializer_class = SectionSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ['classroom', 'shift', 'medium', 'academic_group']
    search_fields = ['name', 'room_number']
    ordering_fields = ['classroom__grade_level', 'name']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Section.objects.none()
        user = self.request.user
        queryset = Section.objects.filter(is_deleted=False).select_related('classroom', 'class_teacher', 'class_teacher__user')
        if not (user.is_superuser or user.role == 'SUPER_ADMIN'):
            queryset = queryset.filter(school=user.school)
        return queryset


class SubjectViewSet(viewsets.ModelViewSet):
    queryset = Subject.objects.all()
    serializer_class = SubjectSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ['classroom', 'academic_group', 'has_practical']
    search_fields = ['code', 'name_en', 'name_bn']
    ordering_fields = ['classroom__grade_level', 'code']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Subject.objects.none()
        user = self.request.user
        queryset = Subject.objects.filter(is_deleted=False).select_related('classroom')
        if not (user.is_superuser or user.role == 'SUPER_ADMIN'):
            queryset = queryset.filter(school=user.school)
        return queryset
