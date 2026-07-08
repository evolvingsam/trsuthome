from rest_framework import serializers
from .models import Manager

class ManagerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Manager
        fields = [
            'id', 'display_name', 'manager_type', 
            'linked_phone_hash', 'linked_bank_account_hash', 
            'aggregate_conduct_score', 'created_at'
        ]
        read_only_fields = ['id', 'linked_phone_hash', 'linked_bank_account_hash', 'aggregate_conduct_score', 'created_at']
