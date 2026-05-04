from django.db import models
from django.contrib.auth.models import AbstractUser

class Doctor(AbstractUser):
    """Extended user model for medical staff."""
    ROLE_CHOICES = [
        ('doctor', 'Doctor'),
        ('samu', 'SAMU Team'),
        ('admin', 'Admin'),
        ('superadmin', 'Super Admin'),
    ]

    carte_med_number = models.CharField(max_length=50, unique=True, blank=True, null=True)
    profile_image = models.ImageField(upload_to='profiles/', blank=True, null=True)
    department = models.ForeignKey(
        'departments.Department',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='doctors'
    )
    phone = models.CharField(max_length=20, blank=True)
    specialty = models.CharField(max_length=100, blank=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='doctor')

    # Accounts locked by default until superadmin approves
    is_active = models.BooleanField(default=False)

    def save(self, *args, **kwargs):
        if self.role == 'superadmin':
            self.is_active = True
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Dr. {self.get_full_name()} ({self.department})"
