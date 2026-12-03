from rest_framework import viewsets, permissions, filters
from django_filters.rest_framework import DjangoFilterBackend
from apps.staff.models import StaffProfile
from apps.staff.serializers import StaffProfileSerializer
from apps.common.permissions import IsSchoolAdmin, IsAdminOrReadOnly

class StaffProfileViewSet(viewsets.ModelViewSet):
    queryset = StaffProfile.objects.all()
    serializer_class = StaffProfileSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['designation', 'status', 'department']
    search_fields = ['employee_id', 'user__first_name', 'user__last_name', 'user__bangla_name', 'user__email', 'user__phone']
    ordering_fields = ['employee_id', 'joining_date', 'basic_salary']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return StaffProfile.objects.none()
        user = self.request.user
        queryset = StaffProfile.objects.filter(is_deleted=False).select_related('school', 'user', 'user__profile')
        if not (user.is_superuser or user.role == 'SUPER_ADMIN'):
            queryset = queryset.filter(school=user.school)
        return queryset

    def perform_create(self, serializer):
        user = self.request.user
        school = user.school if (user.is_authenticated and user.school) else serializer.validated_data.get('school')
        serializer.save(school=school)
