from rest_framework import status, generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Doctor
from .serializers import (
    DoctorRegisterSerializer, DoctorProfileSerializer,
    CustomTokenObtainPairSerializer
)

class IsSuperAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'superadmin'

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = DoctorRegisterSerializer(data=request.data)
        if serializer.is_valid():
            doctor = serializer.save()
            return Response({
                'message': 'Registration successful. Your account is pending administrator approval.',
                'username': doctor.username
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class LogoutView(APIView):
    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({'message': 'Logged out successfully.'})
        except Exception:
            return Response({'message': 'Logged out.'})

class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = DoctorProfileSerializer

    def get_object(self):
        return self.request.user

class AllDoctorsView(APIView):
    permission_classes = [IsSuperAdmin]

    def get(self, request):
        doctors = Doctor.objects.all().select_related('department')
        serializer = DoctorProfileSerializer(doctors, many=True)
        return Response(serializer.data)

class ApproveDoctorView(APIView):
    permission_classes = [IsSuperAdmin]

    def post(self, request, pk):
        try:
            doctor = Doctor.objects.get(pk=pk)
            doctor.is_active = True
            doctor.save()
            return Response({'message': f'Doctor {doctor.username} approved successfully.'})
        except Doctor.DoesNotExist:
            return Response({'error': 'Doctor not found'}, status=status.HTTP_404_NOT_FOUND)

class DevActivateAllView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        count = Doctor.objects.filter(is_active=False).update(is_active=True)
        return Response({'message': f'{count} accounts activated successfully.'})

class SpeechToTextView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        # In a real app, you would use Whisper or Google Speech API here.
        # For this demo, we return a mock transcript.
        return Response({'transcript': "What is the diagnosis for this patient based on the uploaded files?"})
