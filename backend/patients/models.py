from django.db import models
import uuid

class Patient(models.Model):
    GENDER_CHOICES = [
        ('M', 'Male'),
        ('F', 'Female'),
        ('O', 'Other'),
    ]

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    date_of_birth = models.DateField()
    gender = models.CharField(max_length=1, choices=GENDER_CHOICES)
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    blood_type = models.CharField(max_length=5, blank=True)
    
    # Unique QR ID
    qr_id = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name}"

class PatientFile(models.Model):
    patient = models.ForeignKey(Patient, related_name='files', on_delete=models.CASCADE)
    file = models.FileField(upload_to='patient_docs/')
    file_name = models.CharField(max_length=255)
    file_type = models.CharField(max_length=50, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.file_name} for {self.patient.last_name}"

class Consultation(models.Model):
    patient = models.ForeignKey(Patient, related_name='consultations', on_delete=models.CASCADE)
    doctor = models.ForeignKey('accounts.Doctor', on_delete=models.SET_NULL, null=True)
    notes = models.TextField(help_text="Doctor's clinical notes")
    prescription = models.TextField(blank=True, help_text="Ordonnance / Medication")
    analysis_requests = models.TextField(blank=True, help_text="Requested lab tests/analyses")
    attachment = models.FileField(upload_to='consultation_docs/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Consultation for {self.patient} on {self.created_at}"
