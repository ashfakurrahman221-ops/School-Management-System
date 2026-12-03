from django.db import models
from apps.common.models import BaseModel

class StudentAttendance(BaseModel):
    STATUS_CHOICES = (
        ('PRESENT', 'Present (উপস্থিত)'),
        ('ABSENT', 'Absent (অনুপস্থিত)'),
        ('LATE', 'Late (বিলম্বিত)'),
        ('EXCUSED', 'Excused / Leave (ছুটি)'),
    )

    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='student_attendances')
    student = models.ForeignKey('students.StudentProfile', on_delete=models.CASCADE, related_name='attendances')
    section = models.ForeignKey('academics.Section', on_delete=models.CASCADE, related_name='attendances')
    date = models.DateField(db_index=True)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='PRESENT')
    entry_time = models.TimeField(null=True, blank=True)
    remarks = models.CharField(max_length=255, blank=True)
    sms_sent = models.BooleanField(default=False, help_text="True if absent SMS notification was dispatched")

    class Meta:
        ordering = ['-date', 'student']
        unique_together = ('student', 'date')

    def __str__(self):
        return f"{self.student.user.get_full_name} - {self.date}: {self.get_status_display()}"
