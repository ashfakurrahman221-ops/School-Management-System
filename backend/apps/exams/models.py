from decimal import Decimal
from django.db import models
from apps.common.models import BaseModel
from apps.exams.grading import calculate_bangladesh_grade

class ExamTerm(BaseModel):
    EXAM_TYPE_CHOICES = (
        ('FIRST_TERM', '1st Term Exam (১ম সাময়িক পরীক্ষা)'),
        ('HALF_YEARLY', 'Half Yearly Exam (অর্ধ-বার্ষিক পরীক্ষা)'),
        ('ANNUAL', 'Annual Exam (বার্ষিক পরীক্ষা)'),
        ('PRE_TEST_SSC', 'Pre-Test SSC Exam (প্রাক-নির্বাচনী পরীক্ষা)'),
        ('TEST_SSC', 'SSC Test Exam (নির্বাচনী পরীক্ষা)'),
        ('MODEL_TEST', 'Model Test (মডেল টেস্ট)'),
    )

    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='exam_terms')
    academic_year = models.ForeignKey('academics.AcademicYear', on_delete=models.CASCADE, related_name='exam_terms')
    name = models.CharField(max_length=100, help_text="e.g. Annual Examination 2026")
    exam_type = models.CharField(max_length=30, choices=EXAM_TYPE_CHOICES, default='ANNUAL')
    start_date = models.DateField()
    end_date = models.DateField()
    is_published = models.BooleanField(default=False, help_text="Set to True to publish results to students and parents")

    class Meta:
        ordering = ['-start_date']
        unique_together = ('school', 'academic_year', 'name')

    def __str__(self):
        return f"{self.name} ({self.academic_year.name})"


class MarkEntry(BaseModel):
    GRADE_CHOICES = (
        ('A+', 'A+ (5.00)'),
        ('A', 'A (4.00)'),
        ('A-', 'A- (3.50)'),
        ('B', 'B (3.00)'),
        ('C', 'C (2.00)'),
        ('D', 'D (1.00)'),
        ('F', 'F (0.00)'),
    )

    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='marks_entries')
    exam_term = models.ForeignKey(ExamTerm, on_delete=models.CASCADE, related_name='marks_entries')
    student = models.ForeignKey('students.StudentProfile', on_delete=models.CASCADE, related_name='marks_entries')
    subject = models.ForeignKey('academics.Subject', on_delete=models.CASCADE, related_name='marks_entries')
    
    cq_score = models.DecimalField(max_digits=5, decimal_places=2, default=0.00, help_text="Creative Question / Written score")
    mcq_score = models.DecimalField(max_digits=5, decimal_places=2, default=0.00, help_text="MCQ score")
    practical_score = models.DecimalField(max_digits=5, decimal_places=2, default=0.00, help_text="Practical / Lab score")
    
    total_obtained = models.DecimalField(max_digits=5, decimal_places=2, default=0.00)
    letter_grade = models.CharField(max_length=5, choices=GRADE_CHOICES, default='F')
    grade_point = models.DecimalField(max_digits=3, decimal_places=2, default=0.00)
    is_passed = models.BooleanField(default=False)
    remarks = models.CharField(max_length=255, blank=True)

    class Meta:
        ordering = ['student', 'subject']
        unique_together = ('exam_term', 'student', 'subject')

    def __str__(self):
        return f"{self.student.user.get_full_name} - {self.subject.name_en}: {self.total_obtained} ({self.letter_grade})"

    def save(self, *args, **kwargs):
        # Auto-calculate total and grade according to Bangladesh Education Board rules
        self.total_obtained = Decimal(str(self.cq_score)) + Decimal(str(self.mcq_score)) + Decimal(str(self.practical_score))
        total_max_marks = self.subject.total_marks if self.subject else 100
        
        letter_grade, gp, passed = calculate_bangladesh_grade(self.total_obtained, total_max_marks)
        self.letter_grade = letter_grade
        self.grade_point = gp
        self.is_passed = passed
        super().save(*args, **kwargs)
