from django.test import TestCase
from django.contrib.gis.geos import Point
from django.utils import timezone
from datetime import timedelta
from django.apps import apps

from modules.properties.models import Property
from modules.reviews.models import Review
from modules.identity.models import User
from modules.trust_safety.models import ModerationEvent
from modules.trust_safety.services import check_review_anomaly, log_moderation_event
from modules.properties.services import recompute_property_score

class TrustSafetyTests(TestCase):
    def setUp(self):
        self.property = Property.objects.create(
            raw_address="14 Lagos Street, Yaba",
            normalized_address="14 lagos st yaba",
            house_number="14",
            location=Point(3.3792, 6.5244)
        )
        # Create users
        self.users = []
        for i in range(10):
            self.users.append(
                User.objects.create_user(phone_number_hash=f"user_hash_{i}")
            )

    def test_check_review_anomaly_under_threshold(self):
        # Create 4 reviews (threshold is 5)
        for i in range(4):
            Review.objects.create(
                property=self.property,
                reviewer_user=self.users[i],
                conduct_rating=4,
                property_rating=4,
                status='published'
            )
        
        # Anomaly should not be triggered
        self.assertFalse(check_review_anomaly(self.property.id))

    def test_check_review_anomaly_at_threshold(self):
        # Create 5 reviews
        for i in range(5):
            Review.objects.create(
                property=self.property,
                reviewer_user=self.users[i],
                conduct_rating=4,
                property_rating=4,
                status='published'
            )
        
        # Anomaly should be triggered
        self.assertTrue(check_review_anomaly(self.property.id))

    def test_quarantine_and_score_freeze(self):
        # Create 5 published reviews first
        for i in range(5):
            Review.objects.create(
                property=self.property,
                reviewer_user=self.users[i],
                conduct_rating=4,
                property_rating=4,
                status='published'
            )
        
        # Recompute score
        recompute_property_score(self.property.id)
        self.property.refresh_from_db()
        self.assertEqual(float(self.property.aggregate_score), 4.0)
        self.assertFalse(self.property.score_frozen)

        # Trigger submitting 5th review via ReviewCreateView logic simulation
        is_anomalous = check_review_anomaly(self.property.id)
        self.assertTrue(is_anomalous)

        review = Review.objects.create(
            property=self.property,
            reviewer_user=self.users[5],
            conduct_rating=5, # Higher rating that would shift aggregate if counted
            property_rating=5,
            status='quarantined'
        )

        # Apply quarantine actions
        self.property.score_frozen = True
        self.property.save()
        
        log_moderation_event(
            event_type='quarantine',
            target_type='property',
            target_id=self.property.id,
            reason="Velocity anomaly",
        )

        # Try to recompute score (should remain frozen at 4.0, ignoring the 5.0)
        recompute_property_score(self.property.id)
        self.property.refresh_from_db()
        
        self.assertTrue(self.property.score_frozen)
        self.assertEqual(float(self.property.aggregate_score), 4.0)

        # Verify moderation events logged
        events = ModerationEvent.objects.filter(target_id=self.property.id)
        self.assertEqual(events.count(), 1)
        self.assertEqual(events.first().event_type, 'quarantine')
