from rest_framework import viewsets, permissions
from apps.schools.models import School
from apps.schools.serializers import SchoolSerializer
from apps.common.permissions import IsSuperAdmin, IsAdminOrReadOnly

class SchoolViewSet(viewsets.ModelViewSet):
    """
    CRUD for schools.
    Super Admins can create/delete; School Admins can view/update their own school.
    """
    queryset = School.objects.all()
    serializer_class = SchoolSerializer
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ['name_en', 'name_bn', 'eiin_number', 'code']
    filterset_fields = ['board', 'is_active']

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser or (hasattr(user, 'role') and user.role == 'SUPER_ADMIN'):
            return School.objects.filter(is_deleted=False)
        if user.school:
            return School.objects.filter(id=user.school_id, is_deleted=False)
        return School.objects.none()
