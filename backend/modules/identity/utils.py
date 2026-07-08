import hashlib
from django.conf import settings

def hash_phone_number(phone_number: str) -> str:
    """
    Hashes a phone number securely using SHA-256 and a system pepper.
    Standardizes Nigerian phone numbers (+234 / 0) to ensure uniform hashes.
    """
    # Keep only digits
    clean_phone = "".join(filter(str.isdigit, phone_number))
    
    # Standardize Nigerian numbers
    if len(clean_phone) == 11 and clean_phone.startswith("0"):
        # e.g., 08031234567 -> 2348031234567
        clean_phone = "234" + clean_phone[1:]
    elif len(clean_phone) == 10 and (clean_phone.startswith("8") or clean_phone.startswith("7") or clean_phone.startswith("9") or clean_phone.startswith("1")):
        # e.g., 8031234567 -> 2348031234567
        clean_phone = "234" + clean_phone
    elif len(clean_phone) == 13 and clean_phone.startswith("234"):
        # Already standardized
        pass
        
    pepper = getattr(settings, "TRUST_SALT", "LagosTrustHomeSalt_987654321")
    salted = f"{clean_phone}:{pepper}".encode("utf-8")
    return hashlib.sha256(salted).hexdigest()
