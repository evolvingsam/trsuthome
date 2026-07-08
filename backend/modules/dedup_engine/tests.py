from django.test import TestCase
from django.contrib.gis.geos import Point
from modules.properties.models import Property
from modules.reviews.models import Review
from modules.identity.models import User
from modules.trust_safety.models import ModerationEvent
from .services import (
    normalize_address_text,
    extract_house_number,
    match_property,
    merge_properties
)

class DedupEngineTests(TestCase):
    def test_normalize_address_text(self):
        self.assertEqual(normalize_address_text("14 Lagos Street"), "14 lagos st")
        self.assertEqual(normalize_address_text("PLOT 12B, Admiralty Way, Lekki!"), "plot 12b admiralty way lekki")
        self.assertEqual(normalize_address_text("5 Crescent close, Ikeja"), "5 cres cl ikeja")

    def test_extract_house_number(self):
        self.assertEqual(extract_house_number("14 Lagos Street"), "14")
        self.assertEqual(extract_house_number("Plot 12B, Admiralty Way"), "12B")
        self.assertEqual(extract_house_number("Block 4, Flat 2, Bourdillon Rd"), "4")
        self.assertEqual(extract_house_number("Admiralty Way, Lekki"), "")

    def test_match_property_distinct(self):
        # Create base property
        p1 = Property.objects.create(
            raw_address="14 Lagos Street, Yaba",
            normalized_address=normalize_address_text("14 Lagos Street, Yaba"),
            house_number="14",
            location=Point(3.3792, 6.5244) # Yaba area
        )
        
        # Test 1: Same location, different house number -> distinct
        status, match = match_property("16 Lagos Street, Yaba", 3.3792, 6.5244)
        self.assertEqual(status, "distinct")
        self.assertIsNone(match)

        # Test 2: Same house number, different location -> distinct
        status, match = match_property("14 Lagos Street, Yaba", 3.4219, 6.4281) # Lekki area
        self.assertEqual(status, "distinct")
        self.assertIsNone(match)

    def test_match_property_auto_merge(self):
        p1 = Property.objects.create(
            raw_address="14 Lagos Street, Yaba",
            normalized_address=normalize_address_text("14 Lagos Street, Yaba"),
            house_number="14",
            location=Point(3.3792, 6.5244)
        )
        
        # Slightly different spelling, same house number and location -> auto merge
        status, match = match_property("14 Lagos St, Yaba", 3.3792, 6.5244)
        self.assertEqual(status, "auto_merge")
        self.assertEqual(match, p1)

    def test_match_property_manual_merge(self):
        p1 = Property.objects.create(
            raw_address="14 Lagos Street, Yaba",
            normalized_address=normalize_address_text("14 Lagos Street, Yaba"),
            house_number="14",
            location=Point(3.3792, 6.5244)
        )
        
        # Medium similarity, same house number and location -> manual merge
        # "Lagos Street" vs "Lagos Road"
        status, match = match_property("14 Lagos Road, Yaba", 3.3792, 6.5244)
        self.assertEqual(status, "manual_merge")
        self.assertEqual(match, p1)

    def test_merge_properties(self):
        p1 = Property.objects.create(
            raw_address="14 Lagos Street, Yaba",
            normalized_address=normalize_address_text("14 Lagos Street, Yaba"),
            house_number="14",
            location=Point(3.3792, 6.5244)
        )
        p2 = Property.objects.create(
            raw_address="14 Lagos St, Yaba",
            normalized_address=normalize_address_text("14 Lagos St, Yaba"),
            house_number="14",
            location=Point(3.3792, 6.5244)
        )
        
        # Create a reviewer user and a review on p2
        user = User.objects.create_user(phone_number_hash="test_user_hash")
        review = Review.objects.create(
            property=p2,
            reviewer_user=user,
            conduct_rating=4,
            property_rating=5,
            status='published'
        )
        
        # Merge p2 into p1
        merge_properties(p2, p1)
        
        # Verify p2 is merged
        p2.refresh_from_db()
        self.assertEqual(p2.merged_into, p1)
        
        # Verify review transferred to p1
        review.refresh_from_db()
        self.assertEqual(review.property, p1)
        
        # Verify moderation event logged
        event = ModerationEvent.objects.filter(target_id=p2.id, event_type='merge').first()
        self.assertIsNotNone(event)
        self.assertIn("Auto-merged", event.reason)
