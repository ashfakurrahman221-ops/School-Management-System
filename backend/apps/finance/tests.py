from decimal import Decimal
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from apps.schools.models import School
from apps.academics.models import AcademicYear, ClassRoom, Section
from apps.students.models import StudentProfile, StudentEnrollment
from apps.finance.models import FeeHead, FeeInvoice, FeePayment

User = get_user_model()

class FinanceTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.school = School.objects.create(code='SCH-FIN', name_en='Sylhet Pilot High School')
        self.year = AcademicYear.objects.create(
            school=self.school, name='2026', start_date='2026-01-01', end_date='2026-12-31', is_current=True
        )
        self.classroom = ClassRoom.objects.create(school=self.school, grade_level=8, name_en='Class 8')
        self.section = Section.objects.create(school=self.school, classroom=self.classroom, name='Meghna')

        self.accountant = User.objects.create_user(
            username='accountant1', password='AccPassword123!', role='ACCOUNTANT', school=self.school
        )

        self.u1 = User.objects.create_user(username='std_fin', password='p', role='STUDENT', school=self.school, first_name='Rony')
        self.s1 = StudentProfile.objects.create(school=self.school, user=self.u1, admission_number='ADM-8001')
        StudentEnrollment.objects.create(school=self.school, student=self.s1, academic_year=self.year, section=self.section, roll_number=1)

        self.fee_head = FeeHead.objects.create(
            school=self.school,
            name='Monthly Tuition Fee (মাসিক বেতন)',
            code='TUITION',
            default_amount=Decimal('800.00'),
            is_recurring=True
        )

    def test_batch_generate_and_payment_flow(self):
        self.client.force_authenticate(user=self.accountant)

        # 1. Batch generate invoices
        gen_res = self.client.post('/api/v1/finance/invoices/batch-generate/', {
            'section_id': str(self.section.id),
            'fee_head_id': str(self.fee_head.id),
            'title': 'January 2026 Tuition',
            'month': 1,
            'year': 2026,
            'amount': '800.00',
            'due_date': '2026-01-15'
        })
        self.assertEqual(gen_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(gen_res.data['count'], 1)

        # Fetch created invoice
        inv = FeeInvoice.objects.filter(student=self.s1).first()
        self.assertIsNotNone(inv)
        self.assertEqual(inv.status, 'PENDING')
        self.assertEqual(inv.net_amount, Decimal('800.00'))

        # 2. Record partial payment (৳ 500 via bKash)
        pay_res1 = self.client.post(f'/api/v1/finance/invoices/{inv.id}/record-payment/', {
            'amount_paid': '500.00',
            'payment_method': 'BKASH',
            'transaction_id': 'TRX99887766'
        })
        self.assertEqual(pay_res1.status_code, status.HTTP_201_CREATED)
        inv.refresh_from_db()
        self.assertEqual(inv.status, 'PARTIAL')
        self.assertEqual(inv.paid_amount, Decimal('500.00'))

        # 3. Record remaining payment (৳ 300 in CASH)
        pay_res2 = self.client.post(f'/api/v1/finance/invoices/{inv.id}/record-payment/', {
            'amount_paid': '300.00',
            'payment_method': 'CASH'
        })
        self.assertEqual(pay_res2.status_code, status.HTTP_201_CREATED)
        inv.refresh_from_db()
        self.assertEqual(inv.status, 'PAID')
        self.assertEqual(inv.paid_amount, Decimal('800.00'))
