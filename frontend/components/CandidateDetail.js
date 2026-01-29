'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { useParams, useRouter } from 'next/navigation'
import { Form, Button, Row, Col, Card, Spinner, Alert } from 'react-bootstrap'

const CandidateDetail = () => {
  const params = useParams()
  const router = useRouter()
  const [candidate, setCandidate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({})

  useEffect(() => {
    if (params.id) {
      fetchCandidate()
    }
  }, [params.id])

  const fetchCandidate = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/api/candidates/${params.id}/`)
      setCandidate(response.data)
      setFormData(response.data)
    } catch (error) {
      setError('Error fetching candidate')
      console.error('Error fetching candidate:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      // Validate required fields
      if (!formData.name.trim()) {
        alert('Please enter a name')
        setSaving(false)
        return
      }
      if (!formData.email.trim()) {
        alert('Please enter an email')
        setSaving(false)
        return
      }
      if (!formData.phone.trim()) {
        alert('Please enter a phone number')
        setSaving(false)
        return
      }
      if (formData.phone.length !== 10 || isNaN(formData.phone)) {
        alert('Please enter a valid 10-digit phone number')
        setSaving(false)
        return
      }
      if (!formData.address.trim()) {
        alert('Please enter an address')
        setSaving(false)
        return
      }
      if (!formData.family_income) {
        alert('Please select a family income range')
        setSaving(false)
        return
      }

      const ageNum = parseInt(formData.age)
      const incomeNum = parseFloat(formData.family_income)

      const data = {
        ...formData,
        age: ageNum,
        family_income: incomeNum
      }
      await axios.put(`http://localhost:8000/api/candidates/${params.id}/`, data)
      setCandidate(formData)
      setIsEditing(false)
    } catch (error) {
      setError('Error updating candidate')
      console.error('Error updating candidate:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleUploadDocuments = () => {
    // Navigate to upload page or open modal
    router.push(`/candidates/${params.id}/upload`)
  }

  if (loading) {
    return <Spinner animation="border" />
  }

  if (!candidate) {
    return <Alert variant="danger">Candidate not found</Alert>
  }

  return (
    <div>
      <h1>Candidate Details</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card>
        <Card.Body>
          {isEditing ? (
            <Form onSubmit={handleSubmit}>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Name</Form.Label>
                    <Form.Control
                      type="text"
                      name="name"
                      value={formData.name || ''}
                      onChange={handleChange}
                      placeholder="Enter full name"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Age</Form.Label>
                    <Form.Control
                      type="number"
                      name="age"
                      value={formData.age || ''}
                      onChange={handleChange}
                      placeholder="Enter age (18-25)"
                      min="18"
                      max="25"
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email || ''}
                      onChange={handleChange}
                      placeholder="Enter email address"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Phone</Form.Label>
                    <Form.Control
                      type="text"
                      name="phone"
                      value={formData.phone || ''}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="mb-3">
                <Form.Label>Address</Form.Label>
                <Form.Control
                  as="textarea"
                  name="address"
                  value={formData.address || ''}
                  onChange={handleChange}
                  placeholder="Enter full address"
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Skills</Form.Label>
                <Form.Control
                  as="textarea"
                  name="skills"
                  value={formData.skills || ''}
                  onChange={handleChange}
                  placeholder="Enter skills separated by commas"
                />
              </Form.Group>
              <Row>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Family Income</Form.Label>
                    <Form.Select
                      name="family_income"
                      value={formData.family_income || ''}
                      onChange={handleChange}
                    >
                      <option value="">Select family income range</option>
                      <option value="25000">₹0 - ₹50,000</option>
                      <option value="75000">₹50,000 - ₹1,00,000</option>
                      <option value="150000">₹1,00,000 - ₹2,00,000</option>
                      <option value="250000">₹2,00,000 - ₹3,00,000</option>
                      <option value="400000">₹3,00,000+</option>
                    </Form.Select>
            
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>12th Cleared</Form.Label>
                    <div>
                      <Button
                        variant={formData.twelfth_pass ? 'success' : 'outline-success'}
                        onClick={() => setFormData({ ...formData, twelfth_pass: true })}
                        className="me-2"
                      >
                        ✅ Yes
                      </Button>
                      <Button
                        variant={!formData.twelfth_pass ? 'danger' : 'outline-danger'}
                        onClick={() => setFormData({ ...formData, twelfth_pass: false })}
                      >
                        ❌ No
                      </Button>
                    </div>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Employed</Form.Label>
                    <div>
                      <Button
                        variant={!formData.not_working ? 'success' : 'outline-success'}
                        onClick={() => setFormData({ ...formData, not_working: false })}
                        className="me-2"
                      >
                        ✅ Yes
                      </Button>
                      <Button
                        variant={formData.not_working ? 'danger' : 'outline-danger'}
                        onClick={() => setFormData({ ...formData, not_working: true })}
                      >
                        ❌ No
                      </Button>
                    </div>
                  </Form.Group>
                </Col>
              </Row>
              <Button variant="primary" type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button variant="secondary" className="ms-2" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
            </Form>
          ) : (
            <div>
              <Row>
                <Col md={6}>
                  <p><strong>Name:</strong> {candidate.name}</p>
                  <p><strong>Age:</strong> {candidate.age}</p>
                  <p><strong>Email:</strong> {candidate.email}</p>
                  <p><strong>Phone:</strong> {candidate.phone}</p>
                </Col>
                <Col md={6}>
                  <p><strong>Address:</strong> {candidate.address}</p>
                  <p><strong>12th Cleared:</strong> {candidate.twelfth_pass ? 'Yes' : 'No'}</p>
                  <p><strong>Family Income:</strong> {candidate.family_income}</p>
                  <p><strong>Not Working:</strong> {candidate.not_working ? 'Yes' : 'No'}</p>
                  <p><strong>Eligible:</strong> {candidate.eligible}</p>
                </Col>
              </Row>
              <Button variant="primary" className="me-2" onClick={() => setIsEditing(true)}>Edit</Button>
              <Button variant="secondary" onClick={handleUploadDocuments}>Upload Documents</Button>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  )
}

export default CandidateDetail