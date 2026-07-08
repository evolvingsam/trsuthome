import uuid
from django.db import models
from django.conf import settings

class VerificationAttempt(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('verified', 'Verified'),
        ('failed', 'Failed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='verification_attempts'
    )
    property = models.ForeignKey(
        'properties.Property',
        on_delete=models.CASCADE,
        related_name='verification_attempts'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    ocr_extracted_address = models.TextField(null=True, blank=True)
    processed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        app_label = 'verification'

    def __str__(self):
        return f"Verification for {self.user.public_alias} on {self.property} ({self.status})"
