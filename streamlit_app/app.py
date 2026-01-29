import streamlit as st
import requests
import pandas as pd
from PIL import Image
import io

# Backend API base URL
API_BASE = "http://127.0.0.1:8000/api"

st.set_page_config(page_title="Onboarding Dashboard", page_icon="🚀", layout="wide")

# Sidebar navigation
st.sidebar.title("Navigation")
page = st.sidebar.radio("Go to", ["Dashboard", "Candidates", "Add Candidate", "Documents"])

# Function to get data from API
def get_candidates():
    try:
        response = requests.get(f"{API_BASE}/candidates/")
        return response.json() if response.status_code == 200 else []
    except:
        return []

def get_documents():
    try:
        response = requests.get(f"{API_BASE}/documents/")
        return response.json() if response.status_code == 200 else []
    except:
        return []

def create_candidate(data):
    try:
        response = requests.post(f"{API_BASE}/candidates/", json=data)
        return response
    except:
        return None

def upload_document(candidate_id, doc_type, file):
    try:
        files = {'file': (file.name, file, file.type)}
        data = {'candidate': candidate_id, 'document_type': doc_type}
        response = requests.post(f"{API_BASE}/documents/", files=files, data=data)
        return response
    except:
        return None

def upload_bulk_documents(candidate_id, files):
    try:
        data = {'candidate': candidate_id}
        files_dict = {}
        for key, file in files.items():
            if file:
                files_dict[key] = (file.name, file, file.type)
        response = requests.post(f"{API_BASE}/candidates/{candidate_id}/upload_documents/", files=files_dict, data=data)
        return response
    except:
        return None

def validate_eligibility(candidate_id):
    try:
        response = requests.post(f"{API_BASE}/candidates/{candidate_id}/validate_eligibility/")
        return response
    except:
        return None

def update_candidate(candidate_id, data):
    try:
        response = requests.put(f"{API_BASE}/candidates/{candidate_id}/", json=data)
        return response
    except:
        return None

def delete_candidate(candidate_id):
    try:
        response = requests.delete(f"{API_BASE}/candidates/{candidate_id}/")
        return response
    except:
        return None

def delete_document(doc_id):
    try:
        response = requests.delete(f"{API_BASE}/documents/{doc_id}/")
        return response
    except:
        return None

if page == "Dashboard":
    st.title("🚀 Onboarding Dashboard")

    # Fetch data
    candidates = get_candidates()
    documents = get_documents()

    # Metrics
    col1, col2, col3, col4 = st.columns(4)

    with col1:
        st.metric("Total Candidates", len(candidates))

    with col2:
        eligible = sum(1 for c in candidates if c.get('eligible', False))
        st.metric("Eligible Candidates", eligible)

    with col3:
        st.metric("Total Documents", len(documents))

    with col4:
        verified = sum(1 for d in documents if d.get('verified', False))
        st.metric("Verified Documents", verified)

    # Charts
    st.subheader("Candidate Age Distribution")
    if candidates:
        ages = [c['age'] for c in candidates]
        st.bar_chart(pd.Series(ages).value_counts().sort_index())

    st.subheader("Document Types")
    if documents:
        types = [d['document_type'] for d in documents]
        st.bar_chart(pd.Series(types).value_counts())

    # Recent Candidates
    st.subheader("Recent Candidates")
    if candidates:
        df = pd.DataFrame(candidates[-5:])  # Last 5
        st.dataframe(df[['name', 'age', 'email', 'eligible']])

elif page == "Candidates":
    st.title("👥 Candidate Management")

    tab1, tab2 = st.tabs(["View Candidates", "Edit Candidate"])

    with tab1:
        st.subheader("All Candidates")
        candidates = get_candidates()
        if candidates:
            df = pd.DataFrame(candidates)
            st.dataframe(df)

            # Select candidate for actions
            candidate_ids = [str(c['id']) for c in candidates]
            selected_candidate = st.selectbox("Select Candidate for Actions", [""] + candidate_ids)

            if selected_candidate:
                candidate = next((c for c in candidates if str(c['id']) == selected_candidate), None)
                if candidate:
                    col1, col2, col3 = st.columns(3)
                    with col1:
                        if st.button("Validate Eligibility", key=f"validate_{selected_candidate}"):
                            response = validate_eligibility(selected_candidate)
                            if response and response.status_code == 200:
                                st.success("Eligibility validated!")
                                st.rerun()
                            else:
                                st.error("Failed to validate eligibility")
                    with col2:
                        if st.button("Delete Candidate", key=f"delete_{selected_candidate}"):
                            if st.confirm("Are you sure you want to delete this candidate?"):
                                response = delete_candidate(selected_candidate)
                                if response and response.status_code == 204:
                                    st.success("Candidate deleted!")
                                    st.rerun()
                                else:
                                    st.error("Failed to delete candidate")
                    with col3:
                        if st.button("Upload Documents", key=f"upload_{selected_candidate}"):
                            st.session_state['upload_candidate'] = selected_candidate
                            st.rerun()
        else:
            st.write("No candidates found")

    with tab2:
        st.subheader("Edit Candidate")
        candidates = get_candidates()
        if candidates:
            candidate_options = {str(c['id']): c['name'] for c in candidates}
            selected_id = st.selectbox("Select Candidate to Edit", list(candidate_options.keys()), format_func=lambda x: candidate_options[x])

            if selected_id:
                candidate = next((c for c in candidates if str(c['id']) == selected_id), None)
                if candidate:
                    with st.form(key=f"edit_form_{selected_id}"):
                        name = st.text_input("Name", value=candidate['name'])
                        age = st.number_input("Age", value=candidate['age'], min_value=18, max_value=25)
                        email = st.text_input("Email", value=candidate['email'])
                        phone = st.text_input("Phone", value=candidate['phone'])
                        address = st.text_area("Address", value=candidate['address'])
                        twelfth_pass = st.checkbox("12th Pass", value=candidate['twelfth_pass'])
                        family_income = st.number_input("Family Income", value=candidate['family_income'])
                        not_working = st.checkbox("Not Working", value=candidate['not_working'])

                        submitted = st.form_submit_button("Update Candidate")
                        if submitted:
                            data = {
                                'name': name,
                                'age': age,
                                'email': email,
                                'phone': phone,
                                'address': address,
                                'twelfth_pass': twelfth_pass,
                                'family_income': family_income,
                                'not_working': not_working
                            }
                            response = update_candidate(selected_id, data)
                            if response and response.status_code == 200:
                                st.success("Candidate updated!")
                                st.rerun()
                            else:
                                st.error("Failed to update candidate")
        else:
            st.write("No candidates found")

elif page == "Add Candidate":
    st.title("➕ Add New Candidate")

    with st.form("add_candidate_form"):
        name = st.text_input("Name")
        age = st.number_input("Age", min_value=18, max_value=25)
        email = st.text_input("Email")
        phone = st.text_input("Phone")
        address = st.text_area("Address")
        twelfth_pass = st.checkbox("12th Pass")
        family_income = st.number_input("Family Income")
        not_working = st.checkbox("Not Working")

        # Document uploads
        st.subheader("Upload Documents")
        aadhar_file = st.file_uploader("Aadhaar Card", type=['pdf', 'jpg', 'png'])
        twelfth_file = st.file_uploader("12th Marksheet", type=['pdf', 'jpg', 'png'])
        income_file = st.file_uploader("Income Certificate", type=['pdf', 'jpg', 'png'])

        submitted = st.form_submit_button("Add Candidate")
        if submitted:
            data = {
                'name': name,
                'age': age,
                'email': email,
                'phone': phone,
                'address': address,
                'twelfth_pass': twelfth_pass,
                'family_income': family_income,
                'not_working': not_working
            }
            response = create_candidate(data)
            if response and response.status_code == 201:
                candidate_id = response.json()['id']
                st.success(f"Candidate added with ID: {candidate_id}")

                # Upload documents
                if aadhar_file:
                    upload_response = upload_document(candidate_id, 'Aadhaar', aadhar_file)
                    if upload_response and upload_response.status_code == 201:
                        st.success("Aadhaar uploaded")
                    else:
                        st.error("Failed to upload Aadhaar")

                if twelfth_file:
                    upload_response = upload_document(candidate_id, 'Twelfth Certificate', twelfth_file)
                    if upload_response and upload_response.status_code == 201:
                        st.success("12th Marksheet uploaded")
                    else:
                        st.error("Failed to upload 12th Marksheet")

                if income_file:
                    upload_response = upload_document(candidate_id, 'Income Certificate', income_file)
                    if upload_response and upload_response.status_code == 201:
                        st.success("Income Certificate uploaded")
                    else:
                        st.error("Failed to upload Income Certificate")

                st.rerun()
            else:
                st.error("Failed to add candidate")

elif page == "Documents":
    st.title("📄 Document Management")

    documents = get_documents()
    if documents:
        df = pd.DataFrame(documents)
        st.dataframe(df)

        # Select document for actions
        doc_ids = [str(d['id']) for d in documents]
        selected_doc = st.selectbox("Select Document for Actions", [""] + doc_ids)

        if selected_doc:
            doc = next((d for d in documents if str(d['id']) == selected_doc), None)
            if doc:
                st.subheader("Document Details")
                st.write(f"**Type:** {doc['document_type']}")
                st.write(f"**Verified:** {doc['verified']}")
                st.write(f"**Uploaded At:** {doc['uploaded_at']}")
                if doc.get('ocr_text'):
                    st.text_area("OCR Text", value=doc['ocr_text'], height=200)

                if st.button("Delete Document", key=f"delete_doc_{selected_doc}"):
                    if st.confirm("Are you sure you want to delete this document?"):
                        response = delete_document(selected_doc)
                        if response and response.status_code == 204:
                            st.success("Document deleted!")
                            st.rerun()
                        else:
                            st.error("Failed to delete document")
    else:
        st.write("No documents found")

# Handle upload documents modal
if 'upload_candidate' in st.session_state:
    st.title("📤 Upload Documents")
    candidate_id = st.session_state['upload_candidate']

    with st.form("upload_docs_form"):
        aadhar_file = st.file_uploader("Aadhaar Card", type=['pdf', 'jpg', 'png'], key="upload_aadhar")
        twelfth_file = st.file_uploader("12th Marksheet", type=['pdf', 'jpg', 'png'], key="upload_twelfth")
        income_file = st.file_uploader("Income Certificate", type=['pdf', 'jpg', 'png'], key="upload_income")

        submitted = st.form_submit_button("Upload Documents")
        if submitted:
            files = {}
            if aadhar_file:
                files['aadhar'] = aadhar_file
            if twelfth_file:
                files['twelfth'] = twelfth_file
            if income_file:
                files['income'] = income_file

            if files:
                response = upload_bulk_documents(candidate_id, files)
                if response and response.status_code == 200:
                    st.success("Documents uploaded successfully!")
                    del st.session_state['upload_candidate']
                    st.rerun()
                else:
                    st.error("Failed to upload documents")
            else:
                st.warning("Please select at least one file")

    if st.button("Cancel"):
        del st.session_state['upload_candidate']
        st.rerun()