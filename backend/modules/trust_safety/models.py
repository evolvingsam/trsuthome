import uuid
from django.db import models

class ModerationEvent(models.Model):
    EVENT_TYPES = [
        ('quarantine', 'Quarantine'),
        ('merge', 'Merge'),
        ('ban', 'Ban'),
        ('manual_review_flag', 'Manual Review Flag'),
    ]

    TARGET_TYPES = [
        ('review', 'Review'),
        ('property', 'Property'),
        ('user', 'User'),
        ('manager', 'Manager'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    event_type = models.CharField(max_length=50, choices=EVENT_TYPES)
    target_type = models.CharField(max_length=50, choices=TARGET_TYPES)
    target_id = models.UUIDField()
    reason = models.TextField()
    triggered_by = models.CharField(max_length=100, default='system')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        app_label = 'trust_safety'

    def __str__(self):
        return f"{self.event_type} on {self.target_type} ({self.target_id})"
