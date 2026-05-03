from rest_framework import generics, permissions
from .models import Department
from accounts.serializers import DepartmentMinimalSerializer

class DepartmentListView(generics.ListAPIView):
    queryset = Department.objects.all()
    serializer_class = DepartmentMinimalSerializer
    permission_classes = [permissions.AllowAny]
