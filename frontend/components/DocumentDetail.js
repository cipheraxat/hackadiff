'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { useParams } from 'next/navigation'
import { Card, Spinner, Alert, Button } from 'react-bootstrap'

const DocumentDetail = () => {
  const params = useParams()
  const [document, setDocument] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (params.id) {
      fetchDocument()
    }
  }, [params.id])

  const fetchDocument = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/api/documents/${params.id}/`)
      setDocument(response.data)
    } catch (error) {
      setError('Error fetching document')
      console.error('Error fetching document:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <Spinner animation="border" />
  }

  if (!document) {
    return <Alert variant="danger">Document not found</Alert>
  }

  return (
    <div>
      <h1>Document Details</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card>
        <Card.Body>
          <p><strong>ID:</strong> {document.id}</p>
          <p><strong>Candidate:</strong> {document.candidate_name || document.candidate}</p>
          <p><strong>Document Type:</strong> {document.document_type}</p>
          <p><strong>Verified:</strong> {document.verified ? 'Yes' : 'No'}</p>
          {document.verification_reason && (
            <p><strong>Verification Reason:</strong> {document.verification_reason}</p>
          )}
          <p><strong>Uploaded At:</strong> {new Date(document.uploaded_at).toLocaleString()}</p>
          {document.extracted_data && (
            <div>
              <h3>Extracted Data</h3>
              <pre>{JSON.stringify(document.extracted_data, null, 2)}</pre>
            </div>
          )}
          {document.ocr_text && (
            <div>
              <h3>OCR Text</h3>
              <pre>{document.ocr_text}</pre>
            </div>
          )}
          {document.file && (
            <div>
              <h3>File</h3>
              <Button variant="primary" href={document.file} target="_blank">View File</Button>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  )
}

export default DocumentDetail