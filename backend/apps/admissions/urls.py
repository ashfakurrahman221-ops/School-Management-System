from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.admissions.views import AdmissionApplicationViewSet

router = DefaultRouter()
router.register(r'applications', AdmissionApplicationViewSet, basename='admissions')

urlpatterns = [
    path('', include(router.urls)),
]
