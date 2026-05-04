from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import EmergencyCaseViewSet, SAMUMessageViewSet, AITriageView

router = DefaultRouter()
router.register(r'cases', EmergencyCaseViewSet)
router.register(r'messages', SAMUMessageViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('ai/triage/', AITriageView.as_view(), name='ai-triage'),
]
