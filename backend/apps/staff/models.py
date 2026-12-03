from django.db import models
from django.conf import settings
from apps.common.models import BaseModel

class StaffProfile(BaseModel):
    DESIGNATION_CHOICES = (
        ('HEADMASTER', 'Headmaster / Principal (প্রধান শিক্ষক)'),
        ('ASSISTANT_HEADMASTER', 'Assistant Headmaster (সহকারী প্রধান শিক্ষক)'),
        ('SENIOR_TEACHER', 'Senior Teacher (সিনিয়র শিক্ষক)'),
        ('ASSISTANT_TEACHER', 'Assistant Teacher (সহকারী শিক্ষক)'),
        ('LECTURER', 'Lecturer (প্রভাষক)'),
        ('LIBRARIAN', 'Librarian (গ্রন্থাগারিক)'),
        ('ACCOUNTANT', 'Accountant (হিসাবরক্ষক)'),
        ('OFFICE_ASSISTANT', 'Office Assistant / Computer Operator (অফিস সহকারী)'),
        ('STAFF', 'Supporting Staff (সহায়ক কর্মী)'),
    )

    STATUS_CHOICES = (
        ('ACTIVE', 'Active (কর্মরত)'),
        ('ON_LEAVE', 'On Leave (ছুটিতে)'),
        ('RESIGNED', 'Resigned (অব্যাহতিপ্রাপ্ত)'),
        ('RETIRED', 'Retired (অবসরপ্রাপ্ত)'),
    )

    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='staff_members')
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='staff_profile')
    employee_id = models.CharField(max_length=50, db_index=True, help_text="e.g. EMP-2026-001")
    designation = models.CharField(max_length=50, choices=DESIGNATION_CHOICES, default='ASSISTANT_TEACHER')
    department = models.CharField(max_length=100, blank=True, help_text="e.g. Science, Commerce, Arts, Administration")
    qualification = models.CharField(max_length=200, blank=True, help_text="e.g. B.Ed, M.Sc in Mathematics, B.A (Hons) in English")
    joining_date = models.DateField(null=True, blank=True)
    basic_salary = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, help_text="Basic salary in ৳ BDT")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')

    class Meta:
        ordering = ['employee_id']
        unique_together = ('school', 'employee_id')

    def __str__(self):
        return f"{self.user.get_full_name} ({self.get_designation_display()})"
