import uuid
from django.db import models
from apps.common.models import BaseModel

class AdmissionApplication(BaseModel):
    STATUS_CHOICES = (
        ('PENDING', 'Pending Review (বিচারাধীন)'),
        ('APPROVED', 'Approved for Admission (অনুমোদিত)'),
        ('REJECTED', 'Rejected (প্রত্যাখ্যাত)'),
        ('ENROLLED', 'Enrolled (ভর্তি সম্পন্ন)'),
    )

    GENDER_CHOICES = (
        ('MALE', 'Male'),
        ('FEMALE', 'Female'),
        ('OTHER', 'Other'),
    )

    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='admission_applications')
    application_no = models.CharField(max_length=50, unique=True, db_index=True)
    academic_year = models.ForeignKey('academics.AcademicYear', on_delete=models.CASCADE)
    classroom = models.ForeignKey('academics.ClassRoom', on_delete=models.CASCADE, help_text="Class seeking admission to")
    
    # Student details
    applicant_name_en = models.CharField(max_length=150)
    applicant_name_bn = models.CharField(max_length=150, blank=True)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, default='MALE')
    date_of_birth = models.DateField()
    birth_certificate_no = models.CharField(max_length=50, blank=True, help_text="17 digit online birth registration")
    religion = models.CharField(max_length=30, default='Islam')
    blood_group = models.CharField(max_length=5, blank=True)
    
    # Guardian details
    father_name_en = models.CharField(max_length=100)
    father_name_bn = models.CharField(max_length=100, blank=True)
    father_phone = models.CharField(max_length=20, blank=True)
    father_occupation = models.CharField(max_length=100, blank=True)
    
    mother_name_en = models.CharField(max_length=100)
    mother_name_bn = models.CharField(max_length=100, blank=True)
    mother_phone = models.CharField(max_length=20, blank=True)
    
    guardian_phone = models.CharField(max_length=20, help_text="Primary SMS & Emergency Phone No")
    present_address = models.TextField()
    permanent_address = models.TextField(blank=True)
    
    # Previous academic background
    previous_school_name = models.CharField(max_length=200, blank=True)
    previous_class = models.CharField(max_length=50, blank=True)
    previous_gpa = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    admin_notes = models.TextField(blank=True)
    student = models.OneToOneField(
        'students.StudentProfile',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='admission_application'
    )

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.application_no} - {self.applicant_name_en} ({self.classroom.name_en})"

    def save(self, *args, **kwargs):
        if not self.application_no:
            self.application_no = f"ADM-{uuid.uuid4().hex[:8].upper()}"
        super().save(*args, **kwargs)
