from rest_framework import serializers
from .models import Property
from modules.landlord_agent.models import Manager

class ManagerBriefSerializer(serializers.ModelSerializer):
    class Meta:
        model = Manager
        fields = ['id', 'display_name', 'manager_type', 'aggregate_conduct_score']

class PropertySerializer(serializers.ModelSerializer):
    manager = ManagerBriefSerializer(read_only=True)
    longitude = serializers.SerializerMethodField()
    latitude = serializers.SerializerMethodField()

    class Meta:
        model = Property
        fields = [
            'id', 'raw_address', 'normalized_address', 'house_number',
            'longitude', 'latitude', 'geo_bucket_x', 'geo_bucket_y',
            'manager', 'power_band', 'avg_power_hours', 'flood_risk_tag',
            'aggregate_score', 'score_frozen', 'created_at', 'merged_into'
        ]
        read_only_fields = ['id', 'normalized_address', 'geo_bucket_x', 'geo_bucket_y', 'aggregate_score', 'score_frozen', 'created_at']

    def get_longitude(self, obj):
        return obj.location.x if obj.location else None

    def get_latitude(self, obj):
        return obj.location.y if obj.location else None
