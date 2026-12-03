from django.db import models
from django.conf import settings
from apps.common.models import BaseModel

class Notice(BaseModel):
    TARGET_CHOICES = (
        ('ALL', 'All (সকলের জন্য)'),
        ('STUDENT', 'Students Only (শুধুমাত্র শিক্ষার্থীদের জন্য)'),
        ('TEACHER', 'Teachers & Staff Only (শিক্ষকদের জন্য)'),
        ('PARENT', 'Parents / Guardians Only (অভিভাবকদের জন্য)'),
    )

    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='notices')
    title = models.CharField(max_length=255)
    content = models.TextField()
    target_role = models.CharField(max_length=20, choices=TARGET_CHOICES, default='ALL')
    attachment = models.FileField(upload_to='notices/attachments/', null=True, blank=True)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} [{self.get_target_role_display()}]"


class SMSLog(BaseModel):
    TYPE_CHOICES = (
        ('ATTENDANCE_ABSENT', 'Absent Alert (অনুপস্থিতি বার্তা)'),
        ('EXAM_RESULT', 'Exam Result Published (পরীক্ষার ফলাফল)'),
        ('FEE_REMINDER', 'Fee Payment Reminder (বেতন ও বকেয়া নোটিশ)'),
        ('GENERAL_NOTICE', 'General Announcement (সাধারণ নোটিশ)'),
        ('OTP', 'Authentication OTP (ওয়ান টাইম পাসওয়ার্ড)'),
    )

    STATUS_CHOICES = (
        ('QUEUED', 'Queued'),
        ('SENT', 'Sent Successfully'),
        ('FAILED', 'Failed'),
    )

    school = models.ForeignKey('schools.School', on_delete=models.CASCADE, related_name='sms_logs')
    recipient_phone = models.CharField(max_length=20, db_index=True)
    recipient_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='received_sms'
    )
    sms_type = models.CharField(max_length=30, choices=TYPE_CHOICES, default='GENERAL_NOTICE')
    message_body = models.TextField(help_text="UTF-8 Unicode Bengali SMS text")
    gateway_response = models.JSONField(default=dict, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='SENT')
    sent_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-sent_at']

    def __str__(self):
        return f"{self.recipient_phone} - {self.sms_type} [{self.status}]"
