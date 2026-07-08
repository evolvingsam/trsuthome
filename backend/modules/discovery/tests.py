from django.test import TestCase
from django.contrib.gis.geos import Point, Polygon
from django.apps import apps

from modules.properties.models import Property
from modules.identity.models import User
from modules.discovery.models import Wishlist
from modules.notifications.services import check_and_trigger_notifications

class DiscoveryAndNotificationTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(phone_number_hash="wishlist_tester")
        
        # Bounding box for Lekki area
        # Polygon coords: (lng, lat)
        self.lekki_polygon = Polygon(((3.41, 6.42), (3.46, 6.42), (3.46, 6.45), (3.41, 6.45), (3.41, 6.42)))
        
        # Create wishlist watching Lekki area with min_power_hours criteria
        self.wishlist = Wishlist.objects.create(
            user=self.user,
            alert_area=self.lekki_polygon,
            criteria={'min_power_hours': 15.0}
        )

    def test_notification_triggered_matching_geofence_and_criteria(self):
        # Create matching property inside Lekki with 16 power hours
        p_match = Property.objects.create(
            raw_address="14 Admiralty Way, Lekki",
            normalized_address="14 admiralty way lekki",
            house_number="14",
            location=Point(3.43, 6.43), # Inside Lekki polygon
            avg_power_hours=16.0
        )
        
        # Trigger notifications
        triggered_alerts = check_and_trigger_notifications(p_match.id)
        self.assertEqual(triggered_alerts, 1)

    def test_no_notification_due_to_power_hours_criteria_fail(self):
        # Create property inside Lekki but with only 10 power hours
        p_low_power = Property.objects.create(
            raw_address="20 Admiralty Way, Lekki",
            normalized_address="20 admiralty way lekki",
            house_number="20",
            location=Point(3.43, 6.43), # Inside Lekki polygon
            avg_power_hours=10.0
        )
        
        triggered_alerts = check_and_trigger_notifications(p_low_power.id)
        self.assertEqual(triggered_alerts, 0)

    def test_no_notification_due_to_geofence_fail(self):
        # Create property outside Lekki (Yaba) with 18 power hours
        p_outside = Property.objects.create(
            raw_address="14 Lagos St, Yaba",
            normalized_address="14 lagos st yaba",
            house_number="14",
            location=Point(3.37, 6.52), # Outside Lekki polygon
            avg_power_hours=18.0
        )
        
        triggered_alerts = check_and_trigger_notifications(p_outside.id)
        self.assertEqual(triggered_alerts, 0)
