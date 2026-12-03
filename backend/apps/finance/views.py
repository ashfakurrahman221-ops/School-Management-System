from decimal import Decimal
from django.db import transaction
from django.db.models import Sum
from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from apps.finance.models import FeeHead, FeeInvoice, FeePayment
from apps.finance.serializers import (
    FeeHeadSerializer,
    FeeInvoiceSerializer,
    FeePaymentSerializer,
    GenerateBatchInvoicesSerializer
)
from apps.students.models import StudentEnrollment
from apps.academics.models import Section
from apps.common.permissions import IsSchoolAdminOrAccountant, IsAdminOrReadOnly

class FeeHeadViewSet(viewsets.ModelViewSet):
    queryset = FeeHead.objects.all()
    serializer_class = FeeHeadSerializer
    permission_classes = [IsSchoolAdminOrAccountant]
    search_fields = ['name', 'code']
    filterset_fields = ['is_recurring']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return FeeHead.objects.none()
        user = self.request.user
        queryset = FeeHead.objects.filter(is_deleted=False)
        if not (user.is_superuser or user.role == 'SUPER_ADMIN'):
            queryset = queryset.filter(school=user.school)
        return queryset

    def perform_create(self, serializer):
        user = self.request.user
        school = user.school if (user.is_authenticated and user.school) else serializer.validated_data.get('school')
        serializer.save(school=school)


class FeeInvoiceViewSet(viewsets.ModelViewSet):
    queryset = FeeInvoice.objects.all()
    serializer_class = FeeInvoiceSerializer
    permission_classes = [IsSchoolAdminOrAccountant]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'student', 'fee_head', 'month', 'year']
    search_fields = ['invoice_no', 'title', 'student__admission_number', 'student__user__first_name', 'student__user__last_name']
    ordering_fields = ['due_date', 'total_amount', 'created_at']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return FeeInvoice.objects.none()
        user = self.request.user
        queryset = FeeInvoice.objects.filter(is_deleted=False).select_related(
            'school', 'student', 'student__user', 'fee_head'
        ).prefetch_related('payments')
        
        if user.is_superuser or user.role == 'SUPER_ADMIN':
            return queryset
        if user.role in ['SCHOOL_ADMIN', 'ACCOUNTANT']:
            return queryset.filter(school=user.school)
        if user.role == 'STUDENT':
            return queryset.filter(student__user=user)
        if user.role == 'PARENT':
            return queryset.filter(student__guardian_user=user)
        return queryset.none()

    @action(detail=False, methods=['post'], url_path='batch-generate')
    def batch_generate(self, request):
        """Generate tuition/exam invoices for all active students in a section."""
        serializer = GenerateBatchInvoicesSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            section = Section.objects.get(id=data['section_id'], school=request.user.school)
            fee_head = FeeHead.objects.get(id=data['fee_head_id'], school=request.user.school)
        except (Section.DoesNotExist, FeeHead.DoesNotExist):
            return Response({'error': 'Section or Fee Head not found.'}, status=status.HTTP_404_NOT_FOUND)

        enrollments = StudentEnrollment.objects.filter(
            section=section,
            is_active=True,
            is_deleted=False
        ).select_related('student')

        created_invoices = []
        with transaction.atomic():
            for enroll in enrollments:
                inv = FeeInvoice.objects.create(
                    school=request.user.school,
                    student=enroll.student,
                    fee_head=fee_head,
                    title=data['title'],
                    month=data.get('month'),
                    year=data['year'],
                    total_amount=data['amount'],
                    waiver_amount=Decimal('0.00'),
                    due_date=data['due_date'],
                    status='PENDING'
                )
                created_invoices.append(inv)

        return Response({
            'message': f"Successfully generated {len(created_invoices)} invoices for {section.name}.",
            'count': len(created_invoices)
        }, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], url_path='record-payment')
    def record_payment(self, request, pk=None):
        """Record cash or MFS (bKash/Nagad) payment against this invoice."""
        invoice = self.get_object()
        amount_paid = Decimal(str(request.data.get('amount_paid', 0)))
        payment_method = request.data.get('payment_method', 'CASH')
        transaction_id = request.data.get('transaction_id', '')
        remarks = request.data.get('remarks', '')

        if amount_paid <= Decimal('0.00'):
            return Response({'error': 'Payment amount must be greater than zero.'}, status=status.HTTP_400_BAD_REQUEST)

        due = invoice.net_amount - invoice.paid_amount
        if amount_paid > due:
            return Response({'error': f"Payment amount (৳ {amount_paid}) exceeds invoice due amount (৳ {due})."}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            payment = FeePayment.objects.create(
                school=invoice.school,
                invoice=invoice,
                amount_paid=amount_paid,
                payment_method=payment_method,
                transaction_id=transaction_id,
                received_by=request.user,
                remarks=remarks
            )

        return Response(FeeInvoiceSerializer(invoice).data, status=status.HTTP_201_CREATED)


class FeePaymentViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = FeePaymentSerializer
    permission_classes = [IsSchoolAdminOrAccountant]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['payment_method', 'invoice__student']
    search_fields = ['receipt_no', 'transaction_id', 'invoice__invoice_no']
    ordering_fields = ['paid_at', 'amount_paid']

    def get_queryset(self):
        user = self.request.user
        queryset = FeePayment.objects.filter(is_deleted=False).select_related(
            'school', 'invoice', 'invoice__student', 'invoice__student__user', 'received_by'
        )
        if user.is_superuser or user.role == 'SUPER_ADMIN':
            return queryset
        if user.role in ['SCHOOL_ADMIN', 'ACCOUNTANT']:
            return queryset.filter(school=user.school)
        if user.role == 'STUDENT':
            return queryset.filter(invoice__student__user=user)
        if user.role == 'PARENT':
            return queryset.filter(invoice__student__guardian_user=user)
        return queryset.none()
