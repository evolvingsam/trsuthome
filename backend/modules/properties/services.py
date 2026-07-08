from decimal import Decimal
from django.apps import apps
from django.db.models import F

def recompute_property_score(property_id):
    """
    Recomputes the aggregate score for a property.
    Uses weighted averages: verified reviews have higher weight.
    Excluded quarantined/removed reviews. Does nothing if score is frozen.
    """
    Property = apps.get_model('properties', 'Property')
    Review = apps.get_model('reviews', 'Review')
    
    prop = Property.objects.get(id=property_id)
    if prop.score_frozen:
        return prop.aggregate_score

    # Fetch all published reviews
    reviews = Review.objects.filter(property_id=property_id, status='published')
    if not reviews.exists():
        prop.aggregate_score = None
        prop.save(update_fields=['aggregate_score'])
        return None

    # Calculate weighted score: verified has weight 2.0, unverified has weight 1.0
    total_weighted_score = Decimal('0.00')
    total_weight = Decimal('0.00')

    for r in reviews:
        weight = Decimal('2.00') if r.is_verified else Decimal('1.00')
        total_weighted_score += Decimal(str(r.property_rating)) * weight
        total_weight += weight

    if total_weight > 0:
        new_score = total_weighted_score / total_weight
        # Round to 2 decimal places
        prop.aggregate_score = Decimal(str(round(new_score, 2)))
    else:
        prop.aggregate_score = None

    prop.save(update_fields=['aggregate_score'])
    return prop.aggregate_score
