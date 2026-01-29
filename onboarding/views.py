from django.shortcuts import render, redirect
from django.contrib import messages
from .forms import LeadForm
from azure.cognitiveservices.vision.computervision import ComputerVisionClient
from azure.cognitiveservices.vision.computervision.models import OperationStatusCodes
from azure.core.credentials import AzureKeyCredential
from msrest.authentication import CognitiveServicesCredentials
import time
import hashlib
import PyPDF2
import re
import json
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Candidate, Document, Lead
from .serializers import CandidateSerializer, DocumentSerializer, LeadSerializer
SPACY_AVAILABLE = False

def add_lead(request):
    if request.method == 'POST':
        form = LeadForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, 'Lead added successfully!')
            return redirect('add_lead')
    else:
        form = LeadForm()
    return render(request, 'add_lead.html', {'form': form})

def perform_ocr(document):
    import os
    file_path = document.file.path
    ocr_text = ""
    
    try:
        if file_path.lower().endswith('.pdf'):
            # PDF OCR using PyPDF2
            with open(file_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                for page in pdf_reader.pages:
                    ocr_text += page.extract_text() + "\n"
        else:
            # Image OCR using Azure Computer Vision
            computervision_client = ComputerVisionClient(
                endpoint=os.getenv('AZURE_VISION_ENDPOINT', 'https://your-endpoint.cognitiveservices.azure.com/'),
                credentials=CognitiveServicesCredentials(os.getenv('AZURE_VISION_KEY', 'your-key'))
            )
            
            with open(file_path, 'rb') as image_file:
                read_response = computervision_client.read_in_stream(image_file, raw=True)
            
            read_operation_location = read_response.headers["Operation-Location"]
            operation_id = read_operation_location.split("/")[-1]
            
            while True:
                read_result = computervision_client.get_read_result(operation_id)
                if read_result.status not in ['notStarted', 'running']:
                    break
                time.sleep(1)
            
            if read_result.status == OperationStatusCodes.succeeded:
                for text_result in read_result.analyze_result.read_results:
                    for line in text_result.lines:
                        ocr_text += line.text + "\n"
    except Exception as e:
        print(f"OCR failed for {file_path}: {e}")
        ocr_text = ""
    
    document.ocr_text = ocr_text
    document.save()
    
    # Determine document type based on OCR text (only if not already set)
    if not document.document_type or document.document_type == '':
        text_lower = ocr_text.lower()
        if 'aadhar' in text_lower or 'adhaar' in text_lower or 'uid' in text_lower:
            document.document_type = 'aadhar'
        elif '12th' in text_lower or 'twelfth' in text_lower or 'marksheet' in text_lower:
            document.document_type = '12th_marksheet'
        elif 'income' in text_lower or 'certificate' in text_lower:
            document.document_type = 'income_certificate'
        else:
            document.document_type = 'unknown'
    
    document.save()

    extracted_data = {}
    verification_reason = ""
    verified = False

    candidate = document.candidate

    if document.document_type == 'aadhar':
        # Extract name and address
        name_match = re.search(r'Name[:\s]*([^\n]+)', ocr_text, re.IGNORECASE)
        address_match = re.search(r'Address[:\s]*([^\n]+)', ocr_text, re.IGNORECASE)
        
        extracted_data = {
            'name': name_match.group(1).strip() if name_match else None,
            'address': address_match.group(1).strip() if address_match else None,
        }
        
        if extracted_data['name'] and extracted_data['address']:
            name_match_bool = extracted_data['name'].lower() == candidate.name.lower()
            # For Aadhaar, only check name (address can be lenient)
            if name_match_bool:
                verified = True
                verification_reason = "Name matches candidate details."
            else:
                verified = False
                verification_reason = f"Name mismatch: extracted '{extracted_data['name']}' vs '{candidate.name}'."
        elif extracted_data['name']:
            # Only name extracted
            name_match_bool = extracted_data['name'].lower() == candidate.name.lower()
            if name_match_bool:
                verified = True
                verification_reason = "Name matches candidate details."
            else:
                verified = False
                verification_reason = f"Name mismatch: extracted '{extracted_data['name']}' vs '{candidate.name}'."
        else:
            verification_reason = "Could not extract name from document."
            verified = False

    elif document.document_type == '12th_marksheet':
        # Extract name, pass status and marks
        name_match = re.search(r'Name[:\s]*([^\n]+)', ocr_text, re.IGNORECASE)
        extracted_name = name_match.group(1).strip() if name_match else None
        
        passed = 'passed' in ocr_text.lower() or 'pass' in ocr_text.lower()
        marks_match = re.search(r'Marks[:\s]*(\d+)', ocr_text, re.IGNORECASE)
        marks = int(marks_match.group(1)) if marks_match else None
        
        # Check percentage
        percentage_match = re.search(r'(\d+(?:\.\d+)?)%', ocr_text)
        percentage = float(percentage_match.group(1)) if percentage_match else None
        if percentage and percentage >= 40:
            passed = True
        
        extracted_data = {
            'name': extracted_name,
            'passed': passed,
            'marks': marks,
            'percentage': percentage,
        }
        
        # Check name and pass status
        name_verified = extracted_name and extracted_name.lower() == candidate.name.lower()
        pass_verified = passed == candidate.twelfth_pass
        
        if name_verified and pass_verified:
            verified = True
            verification_reason = "Name and pass status match candidate record."
        elif not name_verified and pass_verified:
            verification_reason = f"Name mismatch: extracted '{extracted_name}', candidate '{candidate.name}'."
            verified = False
        elif name_verified and not pass_verified:
            verification_reason = f"Pass status mismatch: document shows {'passed' if passed else 'failed'}, candidate has {candidate.twelfth_pass}."
            verified = False
        else:
            verification_reason = "Name and pass status do not match."
            verified = False

    elif document.document_type == 'income_certificate':
        # Extract amount
        amount_match = re.search(r'Income[:\s]*[^\d]*(\d+)', ocr_text, re.IGNORECASE)
        amount = int(amount_match.group(1)) if amount_match else None
        
        extracted_data = {
            'amount': amount,
        }
        
        # For income, perhaps no strict verification, or check if amount is reasonable
        if amount:
            verified = True
            verification_reason = f"Income amount extracted: {amount}"
        else:
            verified = False
            verification_reason = "Could not extract income amount."

    else:
        verification_reason = "Document type not recognized."
        verified = False

    document.extracted_data = extracted_data
    document.verification_reason = verification_reason
    document.verified = verified
    document.save()

def check_fraud(document):
    # Simple hash for duplicate check
    with open(document.file.path, 'rb') as f:
        hash_value = hashlib.sha256(f.read()).hexdigest()
    document.hash_value = hash_value
    if Document.objects.filter(hash_value=hash_value).exclude(id=document.id).exists():
        # Mark as potential fraud
        document.verified = False
        document.verification_reason += " Duplicate document detected."
    # If no duplicate, don't change verified status (keep OCR result)
    document.save()

class CandidateViewSet(viewsets.ModelViewSet):
    queryset = Candidate.objects.all()
    serializer_class = CandidateSerializer

    def create(self, request, *args, **kwargs):
        print("Request data:", request.data)
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            candidate = serializer.save()
            # Set eligibility
            if candidate.family_income > 300000:
                candidate.eligible = "No"
            elif (18 <= candidate.age <= 25 and
                  candidate.twelfth_pass and
                  candidate.not_working):
                candidate.eligible = "Yes"
            else:
                candidate.eligible = "No"
            candidate.save()
            headers = self.get_success_headers(serializer.data)
            return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
        else:
            print("Serializer errors:", serializer.errors)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def validate_eligibility(self, request, pk=None):
        candidate = self.get_object()
        # Simple validation
        if (18 <= candidate.age <= 25 and
            candidate.twelfth_pass and
            candidate.family_income <= 300000 and
            candidate.not_working):
            candidate.eligible = "Yes"
            candidate.save()
            return Response({'eligible': "Yes"})
        candidate.eligible = "No"
        candidate.save()
        return Response({'eligible': "No"})

    @action(detail=False, methods=['get'])
    def select_batch(self, request):
        """Select 30 most similar and relevant eligible candidates for a new batch"""
        try:
            from sklearn.cluster import KMeans
            from sklearn.preprocessing import StandardScaler
            import numpy as np
        except ImportError:
            return Response({
                'error': 'Machine learning libraries (scikit-learn, numpy) not available. Please install them to use batch selection.'
            }, status=500)
        
        # Get all eligible candidates
        eligible_candidates = Candidate.objects.filter(eligible="Yes")
        
        if len(eligible_candidates) < 30:
            return Response({
                'error': f'Not enough eligible candidates. Found {len(eligible_candidates)}, need at least 30.'
            }, status=400)
        
        # Create feature vectors
        features = []
        candidate_list = []
        
        for candidate in eligible_candidates:
            # Extract skills keywords
            skills_text = candidate.skills.lower() if candidate.skills else ""
            skill_keywords = ['python', 'java', 'javascript', 'react', 'node', 'django', 'sql', 'data', 'machine learning', 'html', 'css']
            skill_vector = [1 if keyword in skills_text else 0 for keyword in skill_keywords]
            
            # Extract location (simplified - just check for major cities)
            address_lower = candidate.address.lower() if candidate.address else ""
            location_features = [
                1 if 'mumbai' in address_lower else 0,
                1 if 'delhi' in address_lower else 0,
                1 if 'bangalore' in address_lower else 0,
                1 if 'chennai' in address_lower else 0,
                1 if 'pune' in address_lower else 0,
                1 if 'hyderabad' in address_lower else 0,
            ]
            
            # Create feature vector
            feature_vector = [
                candidate.age,  # Age
                float(candidate.family_income),  # Income
            ] + skill_vector + location_features
            
            features.append(feature_vector)
            candidate_list.append(candidate)
        
        # Convert to numpy array
        X = np.array(features)
        
        # Standardize features
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)
        
        # Use K-means clustering to find diverse groups
        n_clusters = 6  # 30 candidates / 5 per cluster = 6 clusters
        kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
        clusters = kmeans.fit_predict(X_scaled)
        
        # Select candidates from each cluster (up to 5 per cluster)
        selected_candidates = []
        candidates_per_cluster = 5
        
        for cluster_id in range(n_clusters):
            cluster_candidates = [
                candidate_list[i] for i in range(len(clusters)) 
                if clusters[i] == cluster_id
            ]
            
            # Sort by distance to cluster center for diversity
            if cluster_candidates:
                cluster_center = kmeans.cluster_centers_[cluster_id]
                cluster_features = X_scaled[clusters == cluster_id]
                distances = np.linalg.norm(cluster_features - cluster_center, axis=1)
                
                # Sort candidates by distance (farthest first for diversity)
                sorted_indices = np.argsort(distances)[::-1]
                selected_from_cluster = [
                    cluster_candidates[i] for i in sorted_indices[:candidates_per_cluster]
                ]
                selected_candidates.extend(selected_from_cluster)
        
        # If we have more than 30, trim to 30
        if len(selected_candidates) > 30:
            selected_candidates = selected_candidates[:30]
        
        # Serialize selected candidates
        serializer = self.get_serializer(selected_candidates, many=True)
        
        return Response({
            'batch_size': len(selected_candidates),
            'total_eligible': len(eligible_candidates),
            'candidates': serializer.data,
            'selection_criteria': 'Diverse batch selected using K-means clustering based on age, income, skills, and location'
        })

class LeadViewSet(viewsets.ModelViewSet):
    queryset = Lead.objects.all()
    serializer_class = LeadSerializer

class DocumentViewSet(viewsets.ModelViewSet):
    queryset = Document.objects.select_related('candidate')
    serializer_class = DocumentSerializer

    def perform_create(self, serializer):
        document = serializer.save()
        
        # Normalize document types
        if document.document_type == 'twelfth':
            document.document_type = '12th_marksheet'
        elif document.document_type == 'income':
            document.document_type = 'income_certificate'
        document.save()
        
        # OCR using Azure
        perform_ocr(document)
        # Fraud detection
        check_fraud(document)
        # Check for existing document of same type for same candidate and delete
        existing = Document.objects.filter(
            candidate=document.candidate,
            document_type=document.document_type
        ).exclude(id=document.id)
        if existing.exists():
            existing.delete()
