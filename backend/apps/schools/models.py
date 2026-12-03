from django.db import models
from apps.common.models import BaseModel

class School(BaseModel):
    BOARD_CHOICES = (
        ('DHAKA', 'Dhaka Education Board'),
        ('CHITTAGONG', 'Chittagong Education Board'),
        ('RAJSHAHI', 'Rajshahi Education Board'),
        ('DINAJPUR', 'Dinajpur Education Board'),
        ('COMILLA', 'Comilla Education Board'),
        ('BARISAL', 'Barisal Education Board'),
        ('SYLHET', 'Sylhet Education Board'),
        ('JESSORE', 'Jessore Education Board'),
        ('MYMENSINGH', 'Mymensingh Education Board'),
        ('MADRASAH', 'Bangladesh Madrasah Education Board'),
        ('TECHNICAL', 'Bangladesh Technical Education Board'),
    )

    code = models.CharField(max_length=50, unique=True, db_index=True)
    name_en = models.CharField(max_length=255)
    name_bn = models.CharField(max_length=255, blank=True)
    eiin_number = models.CharField(max_length=20, unique=True, null=True, blank=True, db_index=True)
    board = models.CharField(max_length=50, choices=BOARD_CHOICES, default='DHAKA')
    established_year = models.IntegerField(null=True, blank=True)
    email = models.EmailField(max_length=100, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    logo = models.ImageField(upload_to='schools/logos/', null=True, blank=True)
    principal_signature = models.ImageField(upload_to='schools/signatures/', null=True, blank=True)
    currency_symbol = models.CharField(max_length=10, default='৳')
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.name_en} ({self.eiin_number or self.code})"

    class Meta:
        ordering = ['name_en']
        verbose_name = 'School'
        verbose_name_plural = 'Schools'
