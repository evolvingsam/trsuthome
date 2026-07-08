from django.contrib.gis.geos import Point
from django.contrib.gis.measure import D
from rest_framework import generics, permissions, status
from rest_framework.response import Response

from modules.properties.models import Property
from modules.properties.serializers import PropertySerializer
from .models import Wishlist
from .serializers import WishlistSerializer

class PropertySearchView(generics.ListAPIView):
    serializer_class = PropertySerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = Property.objects.filter(merged_into__isnull=True)

        # Filters
        longitude = self.request.query_params.get('longitude')
        latitude = self.request.query_params.get('latitude')
        radius = self.request.query_params.get('radius', 5000)  # Default 5km radius
        
        power_min = self.request.query_params.get('power_min')
        flood_tag = self.request.query_params.get('flood_tag')
        search_addr = self.request.query_params.get('search')

        if longitude and latitude:
            try:
                lng = float(longitude)
                lat = float(latitude)
                rad = float(radius)
                point = Point(lng, lat, srid=4326)
                queryset = queryset.filter(location__distance_lte=(point, D(m=rad)))
            except ValueError:
                pass

        if power_min:
            try:
                queryset = queryset.filter(avg_power_hours__gte=float(power_min))
            except ValueError:
                pass

        if flood_tag and flood_tag != 'all':
            queryset = queryset.filter(flood_risk_tag=flood_tag)

        if search_addr:
            queryset = queryset.filter(raw_address__icontains=search_addr)

        return queryset.order_by('-created_at')

class WishlistListCreateView(generics.ListCreateAPIView):
    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
