from decimal import Decimal
from django.apps import apps

def recompute_manager_score(manager_id):
    """
    Recomputes the aggregate conduct score for a manager.
    Queries all published reviews for all properties managed by this landlord/agent.
    Weights verified reviews (2.0) higher than unverified reviews (1.0).
    """
    Manager = apps.get_model('landlord_agent', 'Manager')
    Review = apps.get_model('reviews', 'Review')
    
    manager = Manager.objects.get(id=manager_id)
    
    # Find all reviews for properties linked to this manager
    reviews = Review.objects.filter(
        property__manager_id=manager_id,
        status='published'
    )
    
    if not reviews.exists():
        manager.aggregate_conduct_score = None
        manager.save(update_fields=['aggregate_conduct_score'])
        return None
        
    total_weighted_conduct = Decimal('0.00')
    total_weight = Decimal('0.00')
    
    for r in reviews:
        if r.conduct_rating is not None:
            weight = Decimal('2.00') if r.is_verified else Decimal('1.00')
            total_weighted_conduct += Decimal(str(r.conduct_rating)) * weight
            total_weight += weight
            
    if total_weight > 0:
        new_score = total_weighted_conduct / total_weight
        manager.aggregate_conduct_score = Decimal(str(round(new_score, 2)))
    else:
        manager.aggregate_conduct_score = None
        
    manager.save(update_fields=['aggregate_conduct_score'])
    return manager.aggregate_conduct_score
