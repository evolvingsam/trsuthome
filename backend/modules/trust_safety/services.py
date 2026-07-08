from django.apps import apps
from django.utils import timezone
from datetime import timedelta
from django.conf import settings

def check_review_anomaly(property_id) -> bool:
    """
    Checks if review submissions for a property exceed the configured velocity threshold.
    If the threshold is exceeded, returns True (indicating anomaly).
    """
    Review = apps.get_model('reviews', 'Review')
    
    # Get config variables
    max_reviews = getattr(settings, 'VELOCITY_MAX_REVIEWS_24H', 5)
    window_hours = getattr(settings, 'VELOCITY_WINDOW_HOURS', 24)
    
    cutoff_time = timezone.now() - timedelta(hours=window_hours)
    
    # Count reviews in the last X hours for this property
    count = Review.objects.filter(
        property_id=property_id,
        created_at__gte=cutoff_time
    ).count()
    
    # If the new review puts the count above max_reviews, flag it
    return count >= max_reviews

def log_moderation_event(event_type, target_type, target_id, reason, triggered_by='system'):
    """
    Logs a trust & safety moderation event.
    """
    ModerationEvent = apps.get_model('trust_safety', 'ModerationEvent')
    return ModerationEvent.objects.create(
        event_type=event_type,
        target_type=target_type,
        target_id=target_id,
        reason=reason,
        triggered_by=triggered_by
    )
