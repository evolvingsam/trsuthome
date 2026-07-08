from rest_framework import serializers
from .models import Wishlist
from modules.properties.serializers import PropertySerializer

class WishlistSerializer(serializers.ModelSerializer):
    property_details = PropertySerializer(source='property', read_only=True)

    class Meta:
        model = Wishlist
        fields = ['id', 'property', 'property_details', 'criteria', 'created_at']
        read_only_fields = ['id', 'created_at']
