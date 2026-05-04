from rest_framework import serializers
from .models import Patient, PatientFile, Consultation

class ConsultationSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source='doctor.get_full_name', read_only=True)

    class Meta:
        model = Consultation
        fields = ['id', 'doctor', 'doctor_name', 'notes', 'prescription', 'analysis_requests', 'attachment', 'created_at']

class PatientFileSerializer(serializers.ModelSerializer):
    class Meta:
        model = PatientFile
        fields = ['id', 'file', 'file_name', 'file_type', 'uploaded_at']

class PatientSerializer(serializers.ModelSerializer):
    files = PatientFileSerializer(many=True, read_only=True)
    consultations = ConsultationSerializer(many=True, read_only=True)

    class Meta:
        model = Patient
        fields = '__all__'
        read_only_fields = ['qr_id', 'created_at', 'updated_at']
