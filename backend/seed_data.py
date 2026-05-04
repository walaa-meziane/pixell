import os
import django
from datetime import date, timedelta
import random

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'medchain_backend.settings')
django.setup()

from patients.models import Patient, Consultation
from accounts.models import Doctor

def seed_patients():
    # Get a doctor to assign the consultations to
    doctor = Doctor.objects.first()
    
    data = [
        {"name": "Ahmed Ali", "age": 34, "gender": "M", "symptoms": "Fever, cough, fatigue", "diagnosis": "Influenza"},
        {"name": "Mohamed Salah", "age": 45, "gender": "M", "symptoms": "Chest pain, sweating, shortness of breath", "diagnosis": "Myocardial infarction"},
        {"name": "Fatima Zahra", "age": 29, "gender": "F", "symptoms": "Abdominal pain, nausea, fever", "diagnosis": "Appendicitis"},
        {"name": "Amina Benali", "age": 52, "gender": "F", "symptoms": "Frequent urination, thirst, fatigue", "diagnosis": "Diabetes Type 2"},
        {"name": "Youssef Karim", "age": 18, "gender": "M", "symptoms": "Wheezing, shortness of breath", "diagnosis": "Asthma"},
        {"name": "Sara Ahmed", "age": 40, "gender": "F", "symptoms": "Headache, sensitivity to light", "diagnosis": "Migraine"},
        {"name": "Omar Haddad", "age": 60, "gender": "M", "symptoms": "Chronic cough, weight loss", "diagnosis": "Tuberculosis"},
        {"name": "Lina Khaled", "age": 25, "gender": "F", "symptoms": "Skin rash, itching", "diagnosis": "Eczema"},
        {"name": "Karim Mansour", "age": 50, "gender": "M", "symptoms": "Joint pain, stiffness", "diagnosis": "Osteoarthritis"},
        {"name": "Nour Elhuda", "age": 33, "gender": "F", "symptoms": "Burning chest pain, acid reflux", "diagnosis": "GERD"},
        {"name": "Hassan Ali", "age": 70, "gender": "M", "symptoms": "Memory loss, confusion", "diagnosis": "Alzheimer’s disease"},
        {"name": "Salma Nasser", "age": 22, "gender": "F", "symptoms": "Acne, oily skin", "diagnosis": "Acne"},
        {"name": "Bilal Farouk", "age": 47, "gender": "M", "symptoms": "High blood pressure, headache", "diagnosis": "Hypertension"},
        {"name": "Mariam Yacine", "age": 36, "gender": "F", "symptoms": "Fever, cough with mucus", "diagnosis": "Pneumonia"},
        {"name": "Tarek Bensalem", "age": 55, "gender": "M", "symptoms": "Fatigue, cold intolerance", "diagnosis": "Hypothyroidism"},
        {"name": "Rania Saidi", "age": 28, "gender": "F", "symptoms": "Red skin plaques, itching", "diagnosis": "Psoriasis"},
        {"name": "Adel Cherif", "age": 42, "gender": "M", "symptoms": "Seizures, loss of consciousness", "diagnosis": "Epilepsy"},
        {"name": "Samir Bouzid", "age": 38, "gender": "M", "symptoms": "Stomach pain, nausea", "diagnosis": "Gastritis"},
        {"name": "Dalia Rahmani", "age": 31, "gender": "F", "symptoms": "Irregular bowel, abdominal discomfort", "diagnosis": "IBS"},
        {"name": "Zakaria Toumi", "age": 48, "gender": "M", "symptoms": "Severe headache, nausea", "diagnosis": "Migraine"},
    ]

    print(f"Starting seeding of {len(data)} patients...")
    
    for item in data:
        names = item["name"].split(" ")
        first_name = names[0]
        last_name = names[1] if len(names) > 1 else "Patient"
        
        # Calculate DOB based on age
        dob = date.today() - timedelta(days=item["age"]*365)
        
        # Create Patient
        patient, created = Patient.objects.get_or_create(
            first_name=first_name,
            last_name=last_name,
            defaults={
                'date_of_birth': dob,
                'gender': item["gender"],
                'blood_type': random.choice(['A+', 'B+', 'O+', 'AB+', 'A-', 'O-']),
                'phone': f"0550{random.randint(100000, 999999)}"
            }
        )
        
        if created:
            # Create Consultation
            Consultation.objects.create(
                patient=patient,
                doctor=doctor,
                notes=f"SYMPTOMS: {item['symptoms']}\n\nDIAGNOSIS: {item['diagnosis']}",
                prescription="Standard treatment protocol initiated."
            )
            print(f"Added patient: {item['name']}")

    print("Seeding completed successfully!")

if __name__ == "__main__":
    seed_patients()
