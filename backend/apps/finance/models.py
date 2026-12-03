import uuid
from decimal import Decimal
from django.db import models
from django.conf import settings
from apps.common.models import BaseModel

class FeeHead(BaseModel):
    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='fee_heads')
    name = models.CharField(max_length=100, help_text="e.g. Monthly Tuition Fee / মাসিক বেতন, Admission Fee, Exam Fee")
    code = models.CharField(max_length=50, help_text="e.g. TUITION, ADMISSION, EXAM, SESSION")
    default_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, help_text="Default amount in ৳ BDT")
    is_recurring = models.BooleanField(default=True, help_text="Whether this fee repeats monthly")

    class Meta:
        ordering = ['name']
        unique_together = ('school', 'code')

    def __str__(self):
        return f"{self.name} (৳ {self.default_amount})"


class FeeInvoice(BaseModel):
    STATUS_CHOICES = (
        ('PENDING', 'Pending (বকেয়া)'),
        ('PARTIAL', 'Partially Paid (আংশিক পরিশোধিত)'),
        ('PAID', 'Paid in Full (পরিশোধিত)'),
        ('OVERDUE', 'Overdue (মেয়াদোত্তীর্ণ)'),
    )

    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='fee_invoices')
    invoice_no = models.CharField(max_length=50, unique=True, db_index=True)
    student = models.ForeignKey('students.StudentProfile', on_delete=models.CASCADE, related_name='fee_invoices')
    fee_head = models.ForeignKey(FeeHead, on_delete=models.SET_NULL, null=True, blank=True, related_name='invoices')
    title = models.CharField(max_length=200, help_text="e.g. January 2026 Tuition Fee")
    month = models.IntegerField(null=True, blank=True, help_text="Month 1 to 12")
    year = models.IntegerField(help_text="e.g. 2026")
    
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    waiver_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, help_text="Scholarship / waiver discount")
    net_amount = models.DecimalField(max_digits=10, decimal_places=2)
    paid_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    due_date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')

    class Meta:
        ordering = ['-due_date', '-created_at']

    def __str__(self):
        return f"{self.invoice_no} - {self.student.user.get_full_name} (৳ {self.net_amount}) [{self.status}]"

    def save(self, *args, **kwargs):
        if not self.invoice_no:
            self.invoice_no = f"INV-{uuid.uuid4().hex[:8].upper()}"
        self.net_amount = Decimal(str(self.total_amount)) - Decimal(str(self.waiver_amount))
        if self.paid_amount >= self.net_amount:
            self.status = 'PAID'
        elif self.paid_amount > 0:
            self.status = 'PARTIAL'
        super().save(*args, **kwargs)


class FeePayment(BaseModel):
    METHOD_CHOICES = (
        ('CASH', 'Cash (নগদ গ্রহণ)'),
        ('BKASH', 'bKash (বিকাশ)'),
        ('NAGAD', 'Nagad (নগদ)'),
        ('ROCKET', 'Rocket (রকেট)'),
        ('BANK_DEPOSIT', 'Bank Deposit / Slip (ব্যাংক জমা)'),
    )

    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='fee_payments')
    invoice = models.ForeignKey(FeeInvoice, on_delete=models.CASCADE, related_name='payments')
    receipt_no = models.CharField(max_length=50, unique=True, db_index=True)
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2)
    payment_method = models.CharField(max_length=30, choices=METHOD_CHOICES, default='CASH')
    transaction_id = models.CharField(max_length=100, blank=True, help_text="TrxID for bKash/Nagad or Bank Voucher No")
    paid_at = models.DateTimeField(auto_now_add=True)
    received_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='collected_payments'
    )
    remarks = models.CharField(max_length=255, blank=True)

    class Meta:
        ordering = ['-paid_at']

    def __str__(self):
        return f"{self.receipt_no} - ৳ {self.amount_paid} ({self.get_payment_method_display()})"

    def save(self, *args, **kwargs):
        if not self.receipt_no:
            self.receipt_no = f"REC-{uuid.uuid4().hex[:8].upper()}"
        super().save(*args, **kwargs)
        # Update associated invoice paid_amount and status
        inv = self.invoice
        total_paid = inv.payments.aggregate(total=models.Sum('amount_paid'))['total'] or Decimal('0.00')
        inv.paid_amount = total_paid
        if inv.paid_amount >= inv.net_amount:
            inv.status = 'PAID'
        elif inv.paid_amount > Decimal('0.00'):
            inv.status = 'PARTIAL'
        else:
            inv.status = 'PENDING'
        inv.save()
