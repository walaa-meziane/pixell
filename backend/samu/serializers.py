from rest_framework import serializers
from .models import EmergencyCase, SAMUMessage

class EmergencyCaseSerializer(serializers.ModelSerializer):
    samu_team_name = serializers.CharField(source='samu_team.username', read_only=True)
    accepted_by_name = serializers.CharField(source='accepted_by.get_full_name', read_only=True)

    class Meta:
        model = EmergencyCase
        fields = '__all__'
        read_only_fields = ['samu_team', 'status', 'accepted_by', 'created_at']

class SAMUMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = SAMUMessage
        fields = '__all__'
