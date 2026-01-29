# Eligible Candidates Bulk Import Instructions

## Overview
This `eligible_candidates.json` file contains 30 pre-qualified candidates who meet all MagicBus foundation eligibility criteria:
- **Age**: 20-25 years
- **Family Income**: ₹1.75L - ₹2.5L (well under ₹3L limit)
- **Education**: All have passed 12th grade
- **Employment**: All are currently unemployed
- **Skills**: Diverse technical and professional skills

## JSON Structure
Each candidate entry includes:
```json
{
  "name": "Full Name",
  "email": "unique.email@eligible.com",
  "phone": "+91-80000000XX",
  "age": 20-25,
  "skills": "Comma-separated skills string",
  "address": "City, State, India",
  "twelfth_pass": true,
  "family_income": 175000.00 - 250000.00,
  "not_working": true
}
```

## Insomnia Import Instructions

### 1. Setup Request
- **Method**: `POST`
- **URL**: `http://127.0.0.1:8000/api/candidates/`
- **Headers**:
  ```
  Content-Type: application/json
  ```

### 2. Import Process
1. Open Insomnia and create a new request
2. Copy one candidate object from `eligible_candidates.json`
3. Paste into the request body
4. Send the request
5. Repeat for all 30 candidates

### 3. Sample Request Body
```json
{
  "name": "Rahul Sharma",
  "email": "rahul.sharma@eligible.com",
  "phone": "+91-8000000001",
  "age": 22,
  "skills": "Python, Machine Learning",
  "address": "Mumbai, Maharashtra, India",
  "twelfth_pass": true,
  "family_income": 180000.00,
  "not_working": true
}
```

## Expected Response
- **Status**: `201 Created`
- **Success Response**: Candidate object with ID and timestamps

## Bulk Import Script (Alternative)
Use the existing `bulk_import_candidates.py` script by modifying it to use `eligible_candidates.json`:

```python
# In bulk_import_candidates.py, change:
JSON_FILE = "eligible_candidates.json"
```

Then run:
```bash
python bulk_import_candidates.py
```

## Verification
After import, verify the data:
1. **API Check**: `GET http://127.0.0.1:8000/api/candidates/` should show 30+ candidates
2. **Eligibility Check**: All imported candidates should have `eligible: true`
3. **Dashboard**: Check analytics in the frontend dashboard

## Data Characteristics
- **Total Candidates**: 30
- **Age Distribution**: 20-25 years (average ~22.5)
- **Income Range**: ₹1.75L - ₹2.5L
- **Geographic Coverage**: 15+ Indian cities
- **Skill Diversity**: 25+ different skill combinations
- **All Eligible**: Meet 100% of foundation criteria

## Usage in Application
These candidates can be used for:
- Testing document upload workflows
- Demonstrating OCR functionality
- Validating eligibility verification
- Testing dashboard analytics
- Showcasing the complete onboarding flow