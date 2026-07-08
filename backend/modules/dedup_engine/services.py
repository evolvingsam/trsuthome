import re
from django.apps import apps
from django.conf import settings

try:
    from rapidfuzz import fuzz
    def string_similarity(s1: str, s2: str) -> float:
        return fuzz.token_sort_ratio(s1, s2) / 100.0
except ImportError:
    import difflib
    def string_similarity(s1: str, s2: str) -> float:
        return difflib.SequenceMatcher(None, s1, s2).ratio()

def normalize_address_text(address: str) -> str:
    """
    Normalizes address text by lowercasing, removing extra whitespace, 
    stripping special characters, and converting common road suffix abbreviations in Lagos.
    """
    if not address:
        return ""
    addr = address.lower().strip()
    addr = re.sub(r'[^\w\s]', '', addr)  # Remove punctuation
    
    # Common Lagos abbreviation normalization
    abbreviations = {
        r'\bstreet\b': 'st',
        r'\broad\b': 'rd',
        r'\bavenue\b': 'ave',
        r'\bclose\b': 'cl',
        r'\bcrescent\b': 'cres',
        r'\bexpressway\b': 'exp',
        r'\bhighway\b': 'hwy',
        r'\blane\b': 'ln',
        r'\bdrive\b': 'dr'
    }
    
    for pattern, replacement in abbreviations.items():
        addr = re.sub(pattern, replacement, addr)
        
    # Replace multiple spaces with a single space
    addr = re.sub(r'\s+', ' ', addr).strip()
    return addr

def extract_house_number(address: str) -> str:
    """
    Extracts the house or plot number from a Lagos address.
    e.g., '14, Lagos Street' -> '14'
    'Plot 12B, Admiralty Way' -> '12B'
    """
    if not address:
        return ""
    # Match standard leading number: "15 Lagos St" -> "15"
    match = re.match(r'^\s*(\d+[a-zA-Z]?)', address)
    if match:
        return match.group(1).upper()
        
    # Match Plot/Block pattern: "Plot 12B Admiralty Way" -> "12B"
    match = re.search(r'\b(plot|block|flat|house|suite)\s*(\d+[a-zA-Z]?)', address, re.IGNORECASE)
    if match:
        return match.group(2).upper()
        
    # Generic number search
    match = re.search(r'\b(\d+[a-zA-Z]?)\b', address)
    if match:
        return match.group(1).upper()
        
    return ""

def match_property(raw_address: str, longitude: float, latitude: float):
    """
    Given a new raw address and coordinates, searches coordinates neighbors and 
    compares normalized text fuzzy matching and house numbers.
    Returns: (match_status, matched_property)
    match_status: 'auto_merge' | 'manual_merge' | 'distinct'
    """
    Property = apps.get_model('properties', 'Property')
    
    normalized = normalize_address_text(raw_address)
    house_num = extract_house_number(raw_address)
    
    # Calculate grid buckets
    x = int(longitude * 1000)
    y = int(latitude * 1000)
    
    # Retrieve candidates from adjacent buckets (+/- 1 grid cell)
    candidates = Property.objects.filter(
        geo_bucket_x__range=(x - 1, x + 1),
        geo_bucket_y__range=(y - 1, y + 1),
        merged_into__isnull=True
    )
    
    best_candidate = None
    highest_score = 0.0
    
    auto_threshold = getattr(settings, 'AUTO_MERGE_THRESHOLD', 0.92)
    manual_threshold = getattr(settings, 'MANUAL_MERGE_THRESHOLD', 0.75)
    
    for candidate in candidates:
        # Check house number compatibility
        cand_house_num = candidate.house_number
        
        # If one has house number and other does not, or they differ, they are not the same physical structure
        if house_num and cand_house_num and house_num != cand_house_num:
            continue
            
        # Compute string similarity on normalized addresses
        sim_score = string_similarity(normalized, candidate.normalized_address)
        
        if sim_score > highest_score:
            highest_score = sim_score
            best_candidate = candidate
            
    if best_candidate:
        if highest_score >= auto_threshold:
            return 'auto_merge', best_candidate
        elif highest_score >= manual_threshold:
            return 'manual_merge', best_candidate
            
    return 'distinct', None

def merge_properties(source_property, target_property, logged_by='system'):
    """
    Merges source_property into target_property.
    All reviews attached to source_property are transferred to target_property,
    source_property is marked as merged, and a moderation event is logged.
    """
    Review = apps.get_model('reviews', 'Review')
    
    if source_property.id == target_property.id:
        return
        
    # Mark as merged
    source_property.merged_into = target_property
    source_property.save(update_fields=['merged_into'])
    
    # Transfer reviews
    reviews_to_transfer = Review.objects.filter(property=source_property)
    for review in reviews_to_transfer:
        # Avoid breaking unique constraints if the user reviewed both (should not happen, but safeguard)
        if Review.objects.filter(property=target_property, reviewer_user=review.reviewer_user).exists():
            # If review already exists on target, we delete or archive the duplicate source review
            review.delete()
        else:
            review.property = target_property
            review.save(update_fields=['property'])
            
    # Log moderation event
    from modules.trust_safety.services import log_moderation_event
    log_moderation_event(
        event_type='merge',
        target_type='property',
        target_id=source_property.id,
        reason=f"Auto-merged into property {target_property.id} due to high address similarity match.",
        triggered_by=logged_by
    )
    
    # Recompute scores for target
    from modules.properties.services import recompute_property_score
    recompute_property_score(target_property.id)
    if target_property.manager:
        from modules.landlord_agent.services import recompute_manager_score
        recompute_manager_score(target_property.manager.id)
