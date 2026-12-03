from django.db import models
from apps.common.models import BaseModel

class AcademicYear(BaseModel):
    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='academic_years')
    name = models.CharField(max_length=50, help_text="e.g. 2026 or 2026-2027")
    start_date = models.DateField()
    end_date = models.DateField()
    is_current = models.BooleanField(default=False)

    class Meta:
        ordering = ['-start_date']
        unique_together = ('school', 'name')

    def __str__(self):
        return f"{self.name} ({self.school.name_en})"

    def save(self, *args, **kwargs):
        if self.is_current:
            AcademicYear.objects.filter(school=self.school, is_current=True).exclude(id=self.id).update(is_current=False)
        super().save(*args, **kwargs)


class ClassRoom(BaseModel):
    STAGE_CHOICES = (
        ('PRIMARY', 'Primary (Class 1-5)'),
        ('JUNIOR', 'Junior Secondary (Class 6-8)'),
        ('SECONDARY_SSC', 'Secondary / SSC (Class 9-10)'),
    )

    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='classrooms')
    grade_level = models.IntegerField(help_text="Grade level 1 to 10")
    name_en = models.CharField(max_length=50, help_text="e.g. Class 10")
    name_bn = models.CharField(max_length=50, help_text="e.g. ১০ম শ্রেণি")
    stage = models.CharField(max_length=20, choices=STAGE_CHOICES, default='PRIMARY')

    class Meta:
        ordering = ['grade_level']
        unique_together = ('school', 'grade_level')

    def __str__(self):
        return f"{self.name_en} ({self.name_bn})"


class Section(BaseModel):
    SHIFT_CHOICES = (
        ('MORNING', 'Morning Shift (প্রভাতী শাখা)'),
        ('DAY', 'Day Shift (দিবা শাখা)'),
    )

    MEDIUM_CHOICES = (
        ('BANGLA_MEDIUM', 'Bangla Medium'),
        ('ENGLISH_VERSION', 'English Version (NCTB)'),
    )

    GROUP_CHOICES = (
        ('GENERAL', 'General (Common for Class 1-8)'),
        ('SCIENCE', 'Science (বিজ্ঞান)'),
        ('BUSINESS_STUDIES', 'Business Studies (ব্যবসায় শিক্ষা)'),
        ('HUMANITIES', 'Humanities (মানবিক)'),
    )

    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='sections')
    classroom = models.ForeignKey(ClassRoom, on_delete=models.CASCADE, related_name='sections')
    name = models.CharField(max_length=50, help_text="e.g. Padma, Meghna, Jamuna, Shapla, Golap")
    shift = models.CharField(max_length=20, choices=SHIFT_CHOICES, default='DAY')
    medium = models.CharField(max_length=20, choices=MEDIUM_CHOICES, default='BANGLA_MEDIUM')
    academic_group = models.CharField(max_length=20, choices=GROUP_CHOICES, default='GENERAL')
    room_number = models.CharField(max_length=30, blank=True)
    capacity = models.IntegerField(default=45)
    class_teacher = models.ForeignKey(
        'staff.StaffProfile',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='homeroom_sections'
    )

    class Meta:
        ordering = ['classroom__grade_level', 'name']
        unique_together = ('classroom', 'name', 'shift')

    def __str__(self):
        return f"{self.classroom.name_en} - {self.name} ({self.get_shift_display()})"


class Subject(BaseModel):
    GROUP_CHOICES = (
        ('GENERAL', 'General / Compulsory'),
        ('SCIENCE', 'Science'),
        ('BUSINESS_STUDIES', 'Business Studies'),
        ('HUMANITIES', 'Humanities'),
        ('OPTIONAL', 'Optional / 4th Subject'),
    )

    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='subjects')
    classroom = models.ForeignKey(ClassRoom, on_delete=models.CASCADE, related_name='subjects')
    code = models.CharField(max_length=20, help_text="NCTB Subject Code e.g. 101, 107, 109")
    name_en = models.CharField(max_length=100, help_text="e.g. Bangla, English, Mathematics")
    name_bn = models.CharField(max_length=100, help_text="e.g. বাংলা, ইংরেজি, সাধারণ গণিত")
    academic_group = models.CharField(max_length=20, choices=GROUP_CHOICES, default='GENERAL')
    total_marks = models.IntegerField(default=100)
    has_practical = models.BooleanField(default=False)
    cq_marks = models.IntegerField(default=70, help_text="Creative Question / Written marks")
    mcq_marks = models.IntegerField(default=30, help_text="Multiple Choice Question marks")
    practical_marks = models.IntegerField(default=0, help_text="Practical / Lab marks")
    pass_marks = models.IntegerField(default=33)

    class Meta:
        ordering = ['classroom__grade_level', 'code']
        unique_together = ('school', 'classroom', 'code')

    def __str__(self):
        return f"{self.classroom.name_en} - {self.name_en} ({self.code})"
