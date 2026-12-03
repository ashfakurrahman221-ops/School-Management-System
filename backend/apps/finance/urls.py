from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.finance.views import FeeHeadViewSet, FeeInvoiceViewSet, FeePaymentViewSet

router = DefaultRouter()
router.register(r'fee-heads', FeeHeadViewSet, basename='fee-heads')
router.register(r'invoices', FeeInvoiceViewSet, basename='fee-invoices')
router.register(r'payments', FeePaymentViewSet, basename='fee-payments')

urlpatterns = [
    path('', include(router.urls)),
]
