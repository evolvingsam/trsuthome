import uuid
from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator

class Review(models.Model):
    STATUS_CHOICES = [
        ('published', 'Published'),
        ('quarantined', 'Quarantined'),
        ('removed', 'Removed'),
    ]

    FLOOD_TAG_CHOICES = [
        ('none', 'None'),
        ('seasonal', 'Seasonal'),
        ('severe', 'Severe'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    property = models.ForeignKey(
        'properties.Property',
        on_delete=models.CASCADE,
        related_name='reviews'
    )
    
    # Internal only: never exposed via API
    reviewer_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reviews'
    )
    
    is_verified = models.BooleanField(default=False)
    power_hours_reported = models.DecimalField(max_digits=4, decimal_places=1, null=True, blank=True)
    flood_tag_reported = models.CharField(max_length=20, choices=FLOOD_TAG_CHOICES, null=True, blank=True)
    
    # Financial details
    rent_amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    agreement_fee_pct = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    commission_pct = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    service_charge_amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    
    # Scores
    conduct_rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    property_rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    
    free_text_review = models.TextField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='published')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        app_label = 'reviews'
        constraints = [
            models.UniqueConstraint(
                fields=['property', 'reviewer_user'],
                name='unique_property_reviewer_user'
            )
        ]

    def __str__(self):
        return f"Review for {self.property} by {self.reviewer_user.public_alias}"
