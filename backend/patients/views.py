from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Patient, PatientFile
from .serializers import PatientSerializer, PatientFileSerializer

class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all().order_by('-created_at')
    serializer_class = PatientSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=True, methods=['post'])
    def upload_file(self, request, pk=None):
        patient = self.get_object()
        file_obj = request.FILES.get('file')
        if not file_obj:
            return Response({'error': 'No file provided'}, status=status.HTTP_400_BAD_REQUEST)
        
        patient_file = PatientFile.objects.create(
            patient=patient,
            file=file_obj,
            file_name=request.data.get('file_name', file_obj.name),
            file_type=file_obj.content_type
        )
        
        return Response(PatientFileSerializer(patient_file).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def add_consultation(self, request, pk=None):
        patient = self.get_object()
        serializer = ConsultationSerializer(data=request.data)
        if serializer.is_valid():
            # Attachment is already in request.data/FILES
            serializer.save(patient=patient, doctor=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
