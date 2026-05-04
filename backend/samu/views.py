from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import EmergencyCase, SAMUMessage
from .serializers import EmergencyCaseSerializer, SAMUMessageSerializer
from .ai_service import get_diagnosis_suggestions

class EmergencyCaseViewSet(viewsets.ModelViewSet):
    queryset = EmergencyCase.objects.all().order_by('-created_at')
    serializer_class = EmergencyCaseSerializer

    def perform_create(self, serializer):
        serializer.save(samu_team=self.request.user)

    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        emergency = self.get_object()
        if emergency.status != 'pending':
            return Response({'error': 'Already accepted or processed'}, status=status.HTTP_400_BAD_REQUEST)
        
        emergency.status = 'accepted'
        emergency.accepted_by = request.user
        emergency.save()

        # Automatically create a Patient record
        from patients.models import Patient, Consultation
        from datetime import date, timedelta
        
        # Split name (crude way)
        names = emergency.patient_name.split(' ', 1)
        first_name = names[0]
        last_name = names[1] if len(names) > 1 else 'SAMU-Patient'
        
        # Estimate DOB
        birth_date = date.today() - timedelta(days=365 * (emergency.age or 30))
        
        patient = Patient.objects.create(
            first_name=first_name,
            last_name=last_name,
            date_of_birth=birth_date,
            gender=emergency.gender[0].upper() if emergency.gender else 'M',
            phone="SAMU-Emergency"
        )
        
        # Create initial consultation with SAMU data
        Consultation.objects.create(
            patient=patient,
            doctor=request.user if hasattr(request.user, 'role') and request.user.role == 'doctor' else None,
            notes=f"SAMU Emergency Arrival: {emergency.symptoms}",
            prescription=f"Initial Vitals: {emergency.vitals}",
            analysis_requests="Emergency Triage Required"
        )

        return Response(EmergencyCaseSerializer(emergency).data)

    @action(detail=False, methods=['get'])
    def pending(self, request):
        pending_cases = EmergencyCase.objects.filter(status='pending')
        serializer = EmergencyCaseSerializer(pending_cases, many=True)
        return Response(serializer.data)

class SAMUMessageViewSet(viewsets.ModelViewSet):
    queryset = SAMUMessage.objects.all()
    serializer_class = SAMUMessageSerializer

class AITriageView(APIView):
    permission_classes = [permissions.AllowAny]  # Adjust depending on security needs

    def post(self, request):
        symptoms = request.data.get('symptoms', '')
        age = request.data.get('age', 30)
        gender = request.data.get('gender', 'Unknown')
        
        if not symptoms:
            return Response({'error': 'Symptoms are required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            results = get_diagnosis_suggestions(symptoms, age, gender)
            return Response(results, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
