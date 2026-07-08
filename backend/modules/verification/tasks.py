import os
import logging
from celery import shared_task
from django.apps import apps
from django.utils import timezone
from modules.dedup_engine.services import string_similarity, normalize_address_text
from modules.properties.services import recompute_property_score
from modules.landlord_agent.services import recompute_manager_score

logger = logging.getLogger(__name__)

def check_address_match(ocr_text: str, prop_address: str) -> bool:
    """
    Checks if the ocr_text matches the property address.
    Returns True if matches, False otherwise.
    """
    if not ocr_text or not prop_address:
        return False
        
    norm_ocr = normalize_address_text(ocr_text)
    norm_prop = normalize_address_text(prop_address)
    
    # 1. Exact substring check
    if norm_prop in norm_ocr:
        return True
        
    # 2. Check for individual line matches (most documents have addresses on a line)
    for line in ocr_text.lower().split('\n'):
        norm_line = normalize_address_text(line)
        if norm_line and string_similarity(norm_line, norm_prop) >= 0.70:
            return True
            
    # 3. Overall similarity check
    return string_similarity(norm_ocr, norm_prop) >= 0.60

@shared_task
def process_verification_document(attempt_id: str, file_path: str):
    """
    Processes the uploaded verification document asynchronously.
    Runs simulated OCR text extraction, matches addresses,
    updates user verified status, and GUARANTEES cleanup of file.
    """
    VerificationAttempt = apps.get_model('verification', 'VerificationAttempt')
    User = apps.get_model('identity', 'User')
    Review = apps.get_model('reviews', 'Review')
    
    attempt = None
    try:
        attempt = VerificationAttempt.objects.get(id=attempt_id)
        
        # Simulated OCR text extraction.
        # In a real environment, we would call Google Vision / AWS Textract here.
        # For the demo, if the file is a text file, we read its contents.
        # Otherwise, we simulate reading a tenancy agreement or utility bill.
        ocr_text = ""
        if os.path.exists(file_path):
            if file_path.endswith('.txt'):
                with open(file_path, 'r', encoding='utf-8') as f:
                    ocr_text = f.read()
            else:
                # Simulated OCR extraction from image/pdf
                ocr_text = f"Lagos Tenancy Agreement\nTenant Name: {attempt.user.public_alias}\nProperty Address: {attempt.property.raw_address}\nRent Paid."
        
        attempt.ocr_extracted_address = ocr_text
        
        # Verify address match
        is_match = check_address_match(ocr_text, attempt.property.raw_address)
        
        if is_match:
            attempt.status = 'verified'
            
            # Update user verified status
            user = attempt.user
            user.is_verified_tenant = True
            user.save(update_fields=['is_verified_tenant'])
            
            # Update any existing review submitted by this user on this property to verified
            Review.objects.filter(
                property=attempt.property,
                reviewer_user=attempt.user
            ).update(is_verified=True)
            
            # Recompute property & manager scores since weights changed (verified reviews have higher weight)
            recompute_property_score(attempt.property.id)
            if attempt.property.manager:
                recompute_manager_score(attempt.property.manager.id)
                
            logger.info(f"Verification success for user {attempt.user.id} on property {attempt.property.id}")
        else:
            attempt.status = 'failed'
            logger.warning(f"Verification failed: address mismatch for user {attempt.user.id}")
            
        attempt.processed_at = timezone.now()
        attempt.save()
        
    except Exception as e:
        logger.error(f"Error processing verification attempt {attempt_id}: {e}")
        if attempt:
            attempt.status = 'failed'
            attempt.processed_at = timezone.now()
            attempt.save()
            
    finally:
        # Rule 1: Guaranteed deletion of verification file immediately post-processing
        if file_path and os.path.exists(file_path):
            try:
                os.remove(file_path)
                logger.info(f"Successfully deleted transient file: {file_path}")
            except OSError as ex:
                logger.error(f"Failed to delete file {file_path}: {ex}")
