from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import Doctor
from departments.models import Department

class DepartmentMinimalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ['id', 'name', 'code', 'color']

class DoctorRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = Doctor
        fields = [
            'username', 'email', 'first_name', 'last_name', 'password', 'password2',
            'carte_med_number', 'department', 'phone', 'specialty'
        ]

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError({'password': 'Passwords do not match.'})
        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        password = validated_data.pop('password')
        doctor = Doctor(**validated_data)
        doctor.set_password(password)
        doctor.is_active = False  # Locked until superadmin approves
        doctor.save()
        return doctor

class DoctorProfileSerializer(serializers.ModelSerializer):
    department = DepartmentMinimalSerializer(read_only=True)

    class Meta:
        model = Doctor
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'carte_med_number', 'department', 'profile_image',
            'phone', 'specialty', 'role', 'is_active', 'date_joined'
        ]
        read_only_fields = ['is_active', 'role', 'date_joined']

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        from django.contrib.auth import authenticate
        user = authenticate(
            request=self.context.get('request'),
            username=attrs.get('username'),
            password=attrs.get('password')
        )
        if user is None:
            try:
                candidate = Doctor.objects.get(username=attrs.get('username'))
                if not candidate.is_active:
                    raise serializers.ValidationError(
                        'Your account is pending approval. Please wait for an administrator to activate your account.'
                    )
            except Doctor.DoesNotExist:
                pass
            raise serializers.ValidationError('Invalid credentials.')

        data = super().validate(attrs)
        data['user'] = DoctorProfileSerializer(self.user).data
        return data

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['role'] = user.role
        token['department'] = user.department.code if user.department else None
        token['full_name'] = user.get_full_name()
        return token
