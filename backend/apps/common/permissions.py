from rest_framework import permissions

class IsSuperAdmin(permissions.BasePermission):
    """Allows access only to Super Admins."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (request.user.role == 'SUPER_ADMIN' or request.user.is_superuser))

class IsSchoolAdmin(permissions.BasePermission):
    """Allows access to School Admins and Super Admins."""
    def has_permission(self, request, view):
        return bool(
            request.user and request.user.is_authenticated and 
            (request.user.role in ['SCHOOL_ADMIN', 'SUPER_ADMIN'] or request.user.is_superuser)
        )

class IsTeacher(permissions.BasePermission):
    """Allows access only to Teachers."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'TEACHER')

class IsStudent(permissions.BasePermission):
    """Allows access only to Students."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'STUDENT')

class IsParent(permissions.BasePermission):
    """Allows access only to Parents."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'PARENT')

class IsAccountant(permissions.BasePermission):
    """Allows access to Accountants."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'ACCOUNTANT')

class IsLibrarian(permissions.BasePermission):
    """Allows access to Librarians."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'LIBRARIAN')

class IsSchoolAdminOrTeacher(permissions.BasePermission):
    """Allows access to School Admins or Teachers."""
    def has_permission(self, request, view):
        return bool(
            request.user and request.user.is_authenticated and
            (request.user.role in ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'] or request.user.is_superuser)
        )

class IsSchoolAdminOrAccountant(permissions.BasePermission):
    """Allows access to School Admins or Accountants."""
    def has_permission(self, request, view):
        return bool(
            request.user and request.user.is_authenticated and
            (request.user.role in ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'ACCOUNTANT'] or request.user.is_superuser)
        )

class IsAdminOrReadOnly(permissions.BasePermission):
    """Read permissions are allowed to any authenticated request, write to School Admin/Super Admin only."""
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return bool(request.user and request.user.is_authenticated)
        return bool(
            request.user and request.user.is_authenticated and
            (request.user.role in ['SUPER_ADMIN', 'SCHOOL_ADMIN'] or request.user.is_superuser)
        )
