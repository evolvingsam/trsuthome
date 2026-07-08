from rest_framework import serializers
from .models import VerificationAttempt

class VerificationAttemptSerializer(serializers.ModelSerializer):
    class Meta:
        model = VerificationAttempt
        fields = ['id', 'property', 'status', 'ocr_extracted_address', 'processed_at', 'created_at']
        read_only_fields = ['id', 'status', 'ocr_extracted_address', 'processed_at', 'created_at']

class VerificationUploadSerializer(serializers.Serializer):
    property = serializers.UUIDField()
    file = serializers.FileField()
