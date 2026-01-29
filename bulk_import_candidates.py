#!/usr/bin/env python3
"""
Bulk Import Script for Candidates
Run this script to populate the database with candidate entries from a JSON file
Usage: python bulk_import_candidates.py [json_file]
Default: eligible_candidates.json
"""

import requests
import json
import sys
import time

# Configuration
API_BASE_URL = "http://127.0.0.1:8000/api"
CANDIDATES_ENDPOINT = f"{API_BASE_URL}/candidates/"

# Get JSON file from command line argument or use default
JSON_FILE = sys.argv[1] if len(sys.argv) > 1 else "eligible_candidates.json"

def load_candidates():
    """Load candidates from JSON file"""
    try:
        with open(JSON_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        print(f"❌ Error: {JSON_FILE} not found in current directory")
        sys.exit(1)
    except json.JSONDecodeError as e:
        print(f"❌ Error: Invalid JSON in {JSON_FILE}: {e}")
        sys.exit(1)

def test_connection():
    """Test if the API server is running"""
    try:
        response = requests.get("http://127.0.0.1:8000/api/candidates/", timeout=5)
        print(f"Response status: {response.status_code}")
        return response.status_code in [200, 404]  # 404 is ok, means endpoint exists but no data
    except requests.exceptions.RequestException as e:
        print(f"Connection error: {e}")
        return False

def import_candidate(candidate):
    """Import a single candidate"""
    try:
        response = requests.post(
            CANDIDATES_ENDPOINT,
            json=candidate,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )

        if response.status_code == 201:
            return True, f"✓ Created: {candidate['name']}"
        elif response.status_code == 400:
            error_data = response.json()
            return False, f"✗ Validation error for {candidate['name']}: {error_data}"
        elif response.status_code == 500:
            return False, f"✗ Server error for {candidate['name']}: {response.text}"
        else:
            return False, f"✗ Unexpected status {response.status_code} for {candidate['name']}: {response.text}"

    except requests.exceptions.RequestException as e:
        return False, f"✗ Network error for {candidate['name']}: {e}"

def main():
    print("🚀 Starting Bulk Candidate Import")
    print("=" * 50)
    print(f"📄 Using JSON file: {JSON_FILE}")

    # Test connection
    print("🔍 Testing API connection...")
    if not test_connection():
        print("❌ Error: Cannot connect to API server at", API_BASE_URL)
        print("   Make sure Django server is running: python manage.py runserver")
        sys.exit(1)
    print("✅ API server is accessible")

    # Load candidates
    print(f"📂 Loading candidates from {JSON_FILE}...")
    candidates = load_candidates()
    print(f"✅ Loaded {len(candidates)} candidates")

    # Import candidates
    print("\n📤 Starting import process...")
    print("-" * 50)

    success_count = 0
    fail_count = 0

    for i, candidate in enumerate(candidates, 1):
        print("2d", end="", flush=True)

        success, message = import_candidate(candidate)
        print(f" {message}")

        if success:
            success_count += 1
        else:
            fail_count += 1

        # Small delay to avoid overwhelming the server
        time.sleep(0.1)

    # Summary
    print("\n" + "=" * 50)
    print("📊 IMPORT SUMMARY")
    print("=" * 50)
    print(f"✅ Successfully imported: {success_count} candidates")
    print(f"❌ Failed to import: {fail_count} candidates")
    print(f"📈 Success rate: {(success_count/len(candidates)*100):.1f}%")

    if success_count > 0:
        print("\n🎉 Import completed! You can now:")
        print("   • View candidates at: http://127.0.0.1:8000/api/candidates/")
        print("   • Check dashboard at: http://localhost:3002")
        print("   • Run eligibility validation for each candidate")

    if fail_count > 0:
        print(f"\n⚠️  {fail_count} candidates failed to import. Check the errors above.")

if __name__ == "__main__":
    main()