from django.db import models
from django.conf import settings

class EmergencyCase(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending Arrival'),
        ('accepted', 'Accepted by Doctor'),
        ('arrived', 'Arrived at ER'),
        ('cancelled', 'Cancelled'),
    ]

    samu_team = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='samu_cases')
    patient_name = models.CharField(max_length=200)
    age = models.IntegerField(null=True, blank=True)
    gender = models.CharField(max_length=10, blank=True)
    
    # Clinical Data
    vitals = models.TextField(help_text="BP, Pulse, O2, Temp", blank=True)
    symptoms = models.TextField(blank=True)
    notes = models.TextField(blank=True)
    
    # Notification & Control
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    accepted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True, blank=True, 
        related_name='accepted_emergencies'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Emergency: {self.patient_name} ({self.status})"

class SAMUMessage(models.Model):
    """Voice/Chat history for SAMU with AI."""
    samu_team = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    content = models.TextField()
    is_ai = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
