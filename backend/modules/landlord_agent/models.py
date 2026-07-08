import uuid
from django.db import models

class Manager(models.Model):
    MANAGER_TYPES = [
        ('landlord', 'Landlord'),
        ('agent', 'Agent'),
        ('agency', 'Agency'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    display_name = models.CharField(max_length=255)
    manager_type = models.CharField(max_length=20, choices=MANAGER_TYPES)
    
    # Hashes used for cross-listing reputation matching
    linked_phone_hash = models.CharField(max_length=64, null=True, blank=True, db_index=True)
    linked_bank_account_hash = models.CharField(max_length=64, null=True, blank=True, db_index=True)
    
    aggregate_conduct_score = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        app_label = 'landlord_agent'

    def __str__(self):
        return f"{self.display_name} ({self.manager_type})"
