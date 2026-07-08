import uuid
from django.contrib.gis.db import models
from django.conf import settings

class Wishlist(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='wishlists'
    )
    # Optional specific property monitoring
    property = models.ForeignKey(
        'properties.Property',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='watchers'
    )
    # Geofenced alert area using a Polygon geography field
    alert_area = models.PolygonField(geography=True, null=True, blank=True)
    
    # Matching criteria filters (e.g. max_rent, min_power_hours, flood_free)
    criteria = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        app_label = 'discovery'

    def __str__(self):
        return f"Wishlist for {self.user.public_alias} ({self.id})"
