import uuid
from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.utils import timezone
from apps.common.models import TimeStampedModel
from apps.authentication.managers import UserManager

class User(AbstractBaseUser, PermissionsMixin, TimeStampedModel):
    ROLE_CHOICES = (
        ('SUPER_ADMIN', 'Super Admin'),
        ('SCHOOL_ADMIN', 'School Admin (Headmaster / Principal)'),
        ('TEACHER', 'Teacher'),
        ('STUDENT', 'Student'),
        ('PARENT', 'Parent / Guardian'),
        ('ACCOUNTANT', 'Accountant'),
        ('LIBRARIAN', 'Librarian'),
    )

    school = models.ForeignKey(
        'schools.School',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='users',
        help_text='Null for platform Super Admin'
    )
    email = models.EmailField(max_length=255, unique=True, null=True, blank=True, db_index=True)
    phone = models.CharField(max_length=20, unique=True, null=True, blank=True, db_index=True)
    username = models.CharField(max_length=100, unique=True, db_index=True)
    role = models.CharField(max_length=30, choices=ROLE_CHOICES, default='STUDENT')
    first_name = models.CharField(max_length=100, blank=True)
    last_name = models.CharField(max_length=100, blank=True)
    bangla_name = models.CharField(max_length=200, blank=True, help_text='নাম (বাংলায়)')
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_deleted = models.BooleanField(default=False)

    objects = UserManager()

    USERNAME_FIELD = 'username'
    REQUIRED_FIELDS = ['email']

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    def __str__(self):
        full_name = f"{self.first_name} {self.last_name}".strip()
        display_name = full_name if full_name else self.username
        return f"{display_name} ({self.get_role_display()})"

    @property
    def get_full_name(self):
        full_name = f"{self.first_name} {self.last_name}".strip()
        return full_name or self.username


class UserProfile(TimeStampedModel):
    GENDER_CHOICES = (
        ('MALE', 'Male'),
        ('FEMALE', 'Female'),
        ('OTHER', 'Other'),
    )

    BLOOD_GROUP_CHOICES = (
        ('A+', 'A+'),
        ('A-', 'A-'),
        ('B+', 'B+'),
        ('B-', 'B-'),
        ('AB+', 'AB+'),
        ('AB-', 'AB-'),
        ('O+', 'O+'),
        ('O-', 'O-'),
    )

    RELIGION_CHOICES = (
        ('ISLAM', 'Islam'),
        ('HINDUISM', 'Hinduism'),
        ('BUDDHISM', 'Buddhism'),
        ('CHRISTIANITY', 'Christianity'),
        ('OTHER', 'Other'),
    )

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    nid_or_birth_cert = models.CharField(
        max_length=50,
        blank=True,
        help_text='National ID or Digital 17-digit Birth Registration Certificate No'
    )
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, default='MALE')
    blood_group = models.CharField(max_length=5, choices=BLOOD_GROUP_CHOICES, blank=True)
    religion = models.CharField(max_length=20, choices=RELIGION_CHOICES, default='ISLAM')
    present_address = models.TextField(blank=True)
    permanent_address = models.TextField(blank=True)
    district = models.CharField(max_length=50, blank=True, default='Dhaka')
    emergency_contact_name = models.CharField(max_length=100, blank=True)
    emergency_contact_phone = models.CharField(max_length=20, blank=True)

    def __str__(self):
        return f"Profile of {self.user.username}"
