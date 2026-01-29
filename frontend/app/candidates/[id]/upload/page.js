'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Form, Button, Alert, Spinner, Row, Col, Card } from 'react-bootstrap'
import axios from 'axios'

const UploadDocuments = () => {
  const params = useParams()
  const router = useRouter()
  const [files, setFiles] = useState({
    aadhaar: null,
    twelfth_marksheet: null,
    income_certificate: null
  })
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [existingDocs, setExistingDocs] = useState({})
  const [candidate, setCandidate] = useState(null)

  useEffect(() => {
    fetchExistingDocuments()
    fetchCandidate()
  }, [])

  const fetchCandidate = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/api/candidates/${params.id}/`)
      setCandidate(response.data)
    } catch (error) {
      console.error('Error fetching candidate:', error)
    }
  }

  const fetchExistingDocuments = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/api/documents/?candidate=${params.id}`)
      const docs = {}
      response.data.forEach(doc => {
        docs[doc.document_type] = doc
      })
      setExistingDocs(docs)
    } catch (error) {
      console.error('Error fetching existing documents:', error)
    }
  }

  const handleFileChange = (type, file) => {
    setFiles(prev => ({ ...prev, [type]: file }))
  }

  const handleUpload = async (type) => {
    const file = files[type]
    if (!file) {
      setError(`Please select a file for ${type.replace('_', ' ')}`)
      return
    }
    setUploading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('candidate', params.id)
      formData.append('file', file)

      await axios.post('http://localhost:8000/api/documents/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      setFiles(prev => ({ ...prev, [type]: null }))
      fetchExistingDocuments()
    } catch (error) {
      setError(`Error uploading ${type.replace('_', ' ')}`)
      console.error('Error uploading document:', error)
    } finally {
      setUploading(false)
    }
  }

  const formatType = (type) => {
    const formats = {
      'aadhar': 'Aadhaar',
      '12th_marksheet': '12th Marksheet',
      'income_certificate': 'Income Certificate'
    }
    return formats[type] || type
  }

  return (
    <div>
      <h1>Upload Documents for {candidate ? candidate.name : `Candidate ${params.id}`}</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      <Row>
        {['aadhar', '12th_marksheet', 'income_certificate'].map(type => (
          <Col md={4} key={type}>
            <Card className="mb-3">
              <Card.Body>
                <Card.Title>{formatType(type)}</Card.Title>
                {existingDocs[type] && (
                  <p className="text-success">Already uploaded</p>
                )}
                <Form.Group className="mb-3">
                  <Form.Control
                    type="file"
                    onChange={(e) => handleFileChange(type, e.target.files[0])}
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </Form.Group>
                <Button
                  variant="primary"
                  onClick={() => handleUpload(type)}
                  disabled={uploading || !files[type]}
                >
                  {uploading ? <Spinner animation="border" size="sm" /> : 'Upload'}
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
      <Button variant="secondary" onClick={() => router.push(`/candidates/${params.id}`)}>
        Back to Candidate
      </Button>
    </div>
  )
}

export default UploadDocuments