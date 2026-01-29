'use client'

import { useState, useEffect, useMemo } from 'react'
import axios from 'axios'
import { Table, Button, Spinner, Alert } from 'react-bootstrap'
import Link from 'next/link'

const Documents = () => {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const formatDocType = (type) => {
    const formats = {
      'aadhar': 'Aadhaar',
      '12th_marksheet': '12th Marksheet',
      // 'twelfth': '12th Marksheet',
      'income_certificate': 'Income Certificate'
    }
    return formats[type] || type
  }

  useEffect(() => {
    fetchDocuments()
  }, [])

  const groupedDocuments = useMemo(() => {
    return documents.reduce((acc, doc) => {
      const candidateId = doc.candidate;
      if (!acc[candidateId]) {
        acc[candidateId] = { candidate: doc.candidate_name || doc.candidate, documents: [] };
      }
      acc[candidateId].documents.push(doc);
      return acc;
    }, {});
  }, [documents]);

  const groupedArray = Object.values(groupedDocuments);

  const fetchDocuments = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/documents/')
      setDocuments(response.data)
    } catch (error) {
      setError('Error fetching documents')
      console.error('Error fetching documents:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      try {
        await axios.delete(`http://localhost:8000/api/documents/${id}/`)
        fetchDocuments()
      } catch (error) {
        setError('Error deleting document')
        console.error('Error deleting document:', error)
      }
    }
  }

  if (loading) {
    return <Spinner animation="border" />
  }

  return (
    <div>
      <h1>Documents</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      <div className="table-responsive">
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>S.No</th>
              <th>Candidate</th>
              <th>Document Type</th>
              <th>Verified</th>
              <th>Uploaded At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {groupedArray.map((group, groupIndex) => (
              group.documents.map((doc, docIndex) => (
                <tr key={doc.id} className={groupIndex % 2 === 1 ? 'table-light' : ''}>
                  {docIndex === 0 && <td rowSpan={group.documents.length}>{groupIndex + 1}</td>}
                  {docIndex === 0 && <td rowSpan={group.documents.length}>{group.candidate}</td>}
                  <td>{formatDocType(doc.document_type)}</td>
                  <td>{doc.verified ? 'Yes' : 'No'}</td>
                  <td>{new Date(doc.uploaded_at).toLocaleDateString()}</td>
                  <td>
                    <Button as={Link} href={`/documents/${doc.id}`} variant="info" size="sm" className="me-2">View</Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(doc.id)}>Delete</Button>
                  </td>
                </tr>
              ))
            ))}
          </tbody>
        </Table>
      </div>
    </div>
  )
}

export default Documents