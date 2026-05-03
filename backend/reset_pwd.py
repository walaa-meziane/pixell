import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'medchain_backend.settings')
django.setup()

from accounts.models import Doctor
try:
    u = Doctor.objects.get(username='admin')
    u.set_password('admin123')
    u.save()
    print("Password reset successful")
except Exception as e:
    print(f"Error: {e}")
