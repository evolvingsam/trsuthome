from rest_framework import serializers
from .models import Review

class ReviewSerializer(serializers.ModelSerializer):
    reviewer_alias = serializers.SerializerMethodField()
    property_address = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = [
            'id', 'property', 'property_address', 'reviewer_alias', 'is_verified',
            'power_hours_reported', 'flood_tag_reported', 'rent_amount',
            'agreement_fee_pct', 'commission_pct', 'service_charge_amount',
            'conduct_rating', 'property_rating', 'free_text_review',
            'status', 'created_at'
        ]
        read_only_fields = ['id', 'is_verified', 'status', 'created_at']

    def get_reviewer_alias(self, obj):
        # Rule 2: Show alias or Verified Tenant only
        if obj.is_verified:
            return "Verified Tenant"
        return obj.reviewer_user.public_alias

    def get_property_address(self, obj):
        return obj.property.raw_address
