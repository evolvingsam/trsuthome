import uuid
from django.contrib.gis.db import models

class Property(models.Model):
    FLOOD_RISK_TAGS = [
        ('none', 'None'),
        ('seasonal', 'Seasonal'),
        ('severe', 'Severe'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    raw_address = models.TextField()
    normalized_address = models.TextField()
    house_number = models.CharField(max_length=50, null=True, blank=True)
    location = models.PointField(geography=True)  # GIST index automatically created
    geo_bucket_x = models.IntegerField()
    geo_bucket_y = models.IntegerField()
    
    manager = models.ForeignKey(
        'landlord_agent.Manager',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='properties'
    )
    
    power_band = models.CharField(max_length=10, null=True, blank=True)
    avg_power_hours = models.DecimalField(max_digits=4, decimal_places=1, null=True, blank=True)
    flood_risk_tag = models.CharField(max_length=20, choices=FLOOD_RISK_TAGS, default='none')
    
    aggregate_score = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    score_frozen = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    merged_into = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='merged_properties'
    )

    class Meta:
        app_label = 'properties'
        indexes = [
            models.Index(fields=['geo_bucket_x', 'geo_bucket_y'], name='idx_prop_geo_bucket'),
        ]

    def save(self, *args, **kwargs):
        # Auto-compute geo-buckets
        if self.location:
            self.geo_bucket_x = int(self.location.x * 1000)
            self.geo_bucket_y = int(self.location.y * 1000)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.house_number or ''} {self.raw_address[:30]}..."
