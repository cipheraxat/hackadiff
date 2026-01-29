from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator

class Candidate(models.Model):
    name = models.CharField(max_length=255)
    age = models.IntegerField(validators=[MinValueValidator(18), MaxValueValidator(25)])
    email = models.EmailField()
    phone = models.CharField(max_length=15)
    address = models.TextField()
    skills = models.TextField(blank=True)
    twelfth_pass = models.BooleanField(default=False)
    family_income = models.DecimalField(max_digits=10, decimal_places=2)
    not_working = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    eligible = models.CharField(max_length=20, default='Pending Verification')  # To be set after validation
    
    # AI and analytics fields
    ai_eligibility_score = models.DecimalField(max_digits=5, decimal_places=2, default=0.0)
    ai_prediction = models.BooleanField(default=False)
    ai_verification_days = models.IntegerField(default=3)
    motivation_score = models.IntegerField(default=70, validators=[MinValueValidator(0), MaxValueValidator(100)])
    distance_from_center = models.IntegerField(default=15, validators=[MinValueValidator(0), MaxValueValidator(100)])
    
    # Status and tracking fields
    onboarding_status = models.CharField(max_length=50, default='documents_pending')
    education_level = models.CharField(max_length=50, default='12th Pass')
    employment_status = models.CharField(max_length=50, default='Unemployed')
    city = models.CharField(max_length=100, blank=True)
    days_saved = models.IntegerField(default=27)
    manual_verification_days = models.IntegerField(default=30)

    def __str__(self):
        return self.name

class Document(models.Model):
    DOCUMENT_TYPES = [
        ('aadhar', 'Aadhaar Card'),
        ('12th_marksheet', '12th Marksheet'),
        ('income_certificate', 'Income Certificate'),
    ]
    candidate = models.ForeignKey(Candidate, on_delete=models.CASCADE, related_name='documents')
    document_type = models.CharField(max_length=20, choices=DOCUMENT_TYPES)
    file = models.FileField(upload_to='documents/')
    ocr_text = models.TextField(blank=True)
    extracted_data = models.JSONField(blank=True, null=True)  # Store parsed data
    verification_reason = models.TextField(blank=True)  # Reason for verification status
    verified = models.BooleanField(default=False)
    hash_value = models.CharField(max_length=64, blank=True)  # For fraud detection
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.candidate.name} - {self.document_type}"

class Lead(models.Model):
    name = models.CharField(max_length=255)
    phone = models.CharField(max_length=15, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.phone}"
