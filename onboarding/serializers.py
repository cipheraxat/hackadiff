from rest_framework import serializers
from .models import Candidate, Document, Lead

class DocumentSerializer(serializers.ModelSerializer):
    candidate_name = serializers.CharField(source='candidate.name', read_only=True)

    class Meta:
        model = Document
        fields = '__all__'
        extra_kwargs = {
            'document_type': {'required': False},
            'ocr_text': {'required': False},
            'extracted_data': {'required': False},
            'verification_reason': {'required': False},
            'verified': {'required': False},
        }

class CandidateSerializer(serializers.ModelSerializer):
    documents = DocumentSerializer(many=True, read_only=True)

    class Meta:
        model = Candidate
        fields = '__all__'
        extra_kwargs = {
            'ai_eligibility_score': {'required': False},
            'ai_prediction': {'required': False},
            'ai_verification_days': {'required': False},
            'motivation_score': {'required': False},
            'distance_from_center': {'required': False},
            'onboarding_status': {'required': False},
            'education_level': {'required': False},
            'employment_status': {'required': False},
            'city': {'required': False},
            'days_saved': {'required': False},
            'manual_verification_days': {'required': False},
        }

class LeadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = '__all__'