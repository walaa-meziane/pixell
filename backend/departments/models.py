from django.db import models

class Department(models.Model):
    """Hospital department (Cardiology, SAMU, Urgences, etc.)"""
    name = models.CharField(max_length=100, unique=True)
    code = models.CharField(max_length=20, unique=True)
    description = models.TextField(blank=True)
    color = models.CharField(max_length=20, default='#00f0ff')

    def __str__(self):
        return self.name
