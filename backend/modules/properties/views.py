from django.contrib.gis.geos import Point
from rest_framework import generics, permissions, status
from rest_framework.response import Response

from .models import Property
from .serializers import PropertySerializer
from modules.dedup_engine.services import normalize_address_text, extract_house_number

class PropertyCreateView(generics.CreateAPIView):
    serializer_class = PropertySerializer
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request, *args, **kwargs):
        # Extract location floats
        longitude = request.data.get('longitude')
        latitude = request.data.get('latitude')
        raw_address = request.data.get('raw_address')
        
        if not longitude or not latitude or not raw_address:
            return Response(
                {"error": "longitude, latitude, and raw_address are required"},
                status=status.HTTP_400_BAD_REQUEST
            )
            
        try:
            longitude = float(longitude)
            latitude = float(latitude)
        except ValueError:
            return Response({"error": "longitude and latitude must be floats"}, status=status.HTTP_400_BAD_REQUEST)

        # Basic validation: Lagos coordinates bounding box (roughly)
        # Lat: 6.3 to 6.7, Lng: 3.0 to 3.7
        if not (3.0 <= longitude <= 3.8 and 6.2 <= latitude <= 6.8):
            return Response({"error": "Location coordinates must be inside Lagos region"}, status=status.HTTP_400_BAD_REQUEST)

        location = Point(longitude, latitude)
        normalized = normalize_address_text(raw_address)
        house_num = extract_house_number(raw_address)

        # Create Property
        prop = Property.objects.create(
            raw_address=raw_address,
            normalized_address=normalized,
            house_number=house_num,
            location=location,
            power_band=request.data.get('power_band'),
            flood_risk_tag=request.data.get('flood_risk_tag', 'none')
        )
        
        # Trigger notifications alert
        from modules.notifications.services import check_and_trigger_notifications
        check_and_trigger_notifications(prop.id)
        
        serializer = self.get_serializer(prop)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class PropertyDetailView(generics.RetrieveAPIView):
    queryset = Property.objects.all()
    serializer_class = PropertySerializer
    permission_classes = [permissions.AllowAny]
