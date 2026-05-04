from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView, CustomTokenObtainPairView,
    LogoutView, ProfileView, AllDoctorsView, ApproveDoctorView, DevActivateAllView, SpeechToTextView
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', CustomTokenObtainPairView.as_view(), name='login'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('me/', ProfileView.as_view(), name='profile'),
    path('admin/doctors/', AllDoctorsView.as_view(), name='all_doctors'),
    path('admin/doctors/<int:pk>/approve/', ApproveDoctorView.as_view(), name='approve_doctor'),
    path('dev/activate-all/', DevActivateAllView.as_view(), name='dev_activate_all'),
    path('speech/', SpeechToTextView.as_view(), name='speech-to-text'),
]
