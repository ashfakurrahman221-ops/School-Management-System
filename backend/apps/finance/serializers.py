from rest_framework import serializers
from apps.finance.models import FeeHead, FeeInvoice, FeePayment

class FeeHeadSerializer(serializers.ModelSerializer):
    class Meta:
        model = FeeHead
        fields = ['id', 'school', 'name', 'code', 'default_amount', 'is_recurring', 'created_at', 'updated_at']
        read_only_fields = ['id', 'school', 'created_at', 'updated_at']


class FeePaymentSerializer(serializers.ModelSerializer):
    received_by_name = serializers.CharField(source='received_by.get_full_name', read_only=True)
    payment_method_display = serializers.CharField(source='get_payment_method_display', read_only=True)

    class Meta:
        model = FeePayment
        fields = [
            'id', 'school', 'invoice', 'receipt_no', 'amount_paid',
            'payment_method', 'payment_method_display', 'transaction_id',
            'paid_at', 'received_by', 'received_by_name', 'remarks',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'receipt_no', 'paid_at', 'created_at', 'updated_at']


class FeeInvoiceSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.user.get_full_name', read_only=True)
    admission_number = serializers.CharField(source='student.admission_number', read_only=True)
    fee_head_name = serializers.CharField(source='fee_head.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    due_amount = serializers.SerializerMethodField()
    payments = FeePaymentSerializer(many=True, read_only=True)

    class Meta:
        model = FeeInvoice
        fields = [
            'id', 'school', 'invoice_no', 'student', 'student_name', 'admission_number',
            'fee_head', 'fee_head_name', 'title', 'month', 'year',
            'total_amount', 'waiver_amount', 'net_amount', 'paid_amount', 'due_amount',
            'due_date', 'status', 'status_display', 'payments',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'invoice_no', 'net_amount', 'paid_amount', 'status', 'created_at', 'updated_at']

    def get_due_amount(self, obj):
        return float(max(0, obj.net_amount - obj.paid_amount))


class GenerateBatchInvoicesSerializer(serializers.Serializer):
    section_id = serializers.UUIDField(required=True)
    fee_head_id = serializers.UUIDField(required=True)
    title = serializers.CharField(required=True)
    month = serializers.IntegerField(required=False, min_value=1, max_value=12)
    year = serializers.IntegerField(required=True)
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, required=True)
    due_date = serializers.DateField(required=True)
