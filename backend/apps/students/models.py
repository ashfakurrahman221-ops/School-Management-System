from django.db import models
from django.conf import settings
from apps.common.models import BaseModel

class StudentProfile(BaseModel):
    STATUS_CHOICES = (
        ('ACTIVE', 'Active (নিয়মিত শিক্ষার্থী)'),
        ('INACTIVE', 'Inactive (অনিয়মিত)'),
        ('PASSED_OUT', 'Passed Out (উত্তীর্ণ)'),
        ('TRANSFERRED', 'Transferred / TC (ছাড়পত্রপ্রাপ্ত)'),
    )

    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='students')
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='student_profile')
    admission_number = models.CharField(max_length=50, db_index=True, help_text="Unique admission ID per school")
    board_registration_no = models.CharField(
        max_length=50,
        blank=True,
        null=True,
        help_text="Education Board Registration No for Class 8 / SSC"
    )
    father_name_en = models.CharField(max_length=100, blank=True)
    father_name_bn = models.CharField(max_length=100, blank=True)
    father_occupation = models.CharField(max_length=100, blank=True)
    mother_name_en = models.CharField(max_length=100, blank=True)
    mother_name_bn = models.CharField(max_length=100, blank=True)
    mother_occupation = models.CharField(max_length=100, blank=True)
    guardian_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='wards',
        help_text='Linked parent/guardian account'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')

    class Meta:
        ordering = ['admission_number']
        unique_together = ('school', 'admission_number')

    def __str__(self):
        return f"{self.user.get_full_name} ({self.admission_number})"


class StudentEnrollment(BaseModel):
    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='enrollments')
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='enrollments')
    academic_year = models.ForeignKey('academics.AcademicYear', on_delete=models.CASCADE, related_name='enrollments')
    section = models.ForeignKey('academics.Section', on_delete=models.CASCADE, related_name='enrollments')
    roll_number = models.IntegerField(db_index=True, help_text="Class roll number")
    enrolled_date = models.DateField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['academic_year', 'section', 'roll_number']
        unique_together = ('academic_year', 'section', 'roll_number')

    def __str__(self):
        return f"{self.student.user.get_full_name} - Roll: {self.roll_number} ({self.section})"
