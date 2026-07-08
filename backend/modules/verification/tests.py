import os
from django.test import TestCase
from django.contrib.gis.geos import Point
from django.conf import settings
from django.apps import apps

from modules.properties.models import Property
from modules.reviews.models import Review
from modules.identity.models import User
from modules.verification.models import VerificationAttempt
from .tasks import process_verification_document

class VerificationTests(TestCase):
    def setUp(self):
        self.property = Property.objects.create(
            raw_address="14 Admiralty Way, Lekki",
            normalized_address="14 admiralty way lekki",
            house_number="14",
            location=Point(3.4219, 6.4281)
        )
        self.user = User.objects.create_user(phone_number_hash="tenant_hash_123")
        
        # Submit an initial unverified review
        self.review = Review.objects.create(
            property=self.property,
            reviewer_user=self.user,
            conduct_rating=4,
            property_rating=4,
            status='published',
            is_verified=False
        )

    def test_ocr_and_deletion_on_success(self):
        attempt = VerificationAttempt.objects.create(
            user=self.user,
            property=self.property,
            status='pending'
        )

        # Create temporary file to simulate upload
        temp_dir = os.path.join(settings.MEDIA_ROOT, 'temp_verification')
        os.makedirs(temp_dir, exist_ok=True)
        file_path = os.path.join(temp_dir, f"{attempt.id}.txt")
        
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write("Lagos Tenancy Receipt\nProperty Address: 14 Admiralty Way, Lekki\nAuthorized Sign.")

        self.assertTrue(os.path.exists(file_path))

        # Run process task synchronously
        process_verification_document(str(attempt.id), file_path)

        # Check results
        attempt.refresh_from_db()
        self.assertEqual(attempt.status, 'verified')
        
        self.user.refresh_from_db()
        self.assertTrue(self.user.is_verified_tenant)

        self.review.refresh_from_db()
        self.assertTrue(self.review.is_verified)

        # Verify that file has been cleaned up/deleted
        self.assertFalse(os.path.exists(file_path))

    def test_ocr_and_deletion_on_failure(self):
        attempt = VerificationAttempt.objects.create(
            user=self.user,
            property=self.property,
            status='pending'
        )

        temp_dir = os.path.join(settings.MEDIA_ROOT, 'temp_verification')
        os.makedirs(temp_dir, exist_ok=True)
        file_path = os.path.join(temp_dir, f"{attempt.id}.txt")
        
        with open(file_path, 'w', encoding='utf-8') as f:
            # Different address -> should fail verification
            f.write("Lagos Tenancy Receipt\nProperty Address: 100 Broad Street, Lagos Island\nAuthorized Sign.")

        self.assertTrue(os.path.exists(file_path))

        process_verification_document(str(attempt.id), file_path)

        # Check results
        attempt.refresh_from_db()
        self.assertEqual(attempt.status, 'failed')
        
        self.user.refresh_from_db()
        self.assertFalse(self.user.is_verified_tenant)

        self.review.refresh_from_db()
        self.assertFalse(self.review.is_verified)

        # Verify that file has been cleaned up/deleted anyway
        self.assertFalse(os.path.exists(file_path))
