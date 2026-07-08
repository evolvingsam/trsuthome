import logging
from django.apps import apps

logger = logging.getLogger(__name__)

def check_and_trigger_notifications(property_id):
    """
    Checks if a newly created/updated property matches any wishlist alerts
    (geofenced polygon bounds or general criteria) and triggers simulated notifications.
    """
    Property = apps.get_model('properties', 'Property')
    Wishlist = apps.get_model('discovery', 'Wishlist')
    
    try:
        prop = Property.objects.get(id=property_id)
    except Property.DoesNotExist:
        return
        
    # Find all wishlists
    wishlists = Wishlist.objects.all()
    
    triggered_count = 0
    for w in wishlists:
        match = False
        
        # 1. Check specific property match
        if w.property_id and w.property_id == prop.id:
            match = True
            
        # 2. Check geofenced polygon area contains location
        elif w.alert_area and w.alert_area.contains(prop.location):
            # Check criteria filters if defined
            criteria = w.criteria or {}
            
            # Match criteria
            min_power = criteria.get('min_power_hours')
            max_flood = criteria.get('max_flood_risk') # 'none' | 'seasonal' | 'severe'
            
            criteria_match = True
            
            if min_power and prop.avg_power_hours is not None:
                if prop.avg_power_hours < float(min_power):
                    criteria_match = False
                    
            if max_flood and prop.flood_risk_tag:
                risk_levels = {'none': 0, 'seasonal': 1, 'severe': 2}
                prop_risk = risk_levels.get(prop.flood_risk_tag, 0)
                max_allowed_risk = risk_levels.get(max_flood, 0)
                if prop_risk > max_allowed_risk:
                    criteria_match = False
                    
            if criteria_match:
                match = True
                
        if match:
            # Trigger alert (Simulated by logging to console / task queue)
            logger.info(
                f"[NOTIFICATION ALERT] User {w.user.public_alias} notified: "
                f"Property '{prop.raw_address}' matches wishlist alert {w.id}!"
            )
            triggered_count += 1
            
    return triggered_count
