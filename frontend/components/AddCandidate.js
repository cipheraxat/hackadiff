'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import axios from 'axios'
import { Form, Button, Row, Col, Card } from 'react-bootstrap'

const AddCandidate = () => {
  const searchParams = useSearchParams()
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    email: '',
    phone: '',
    address: '',
    skills: '',
    twelfth_pass: false,
    family_income: '',
    not_working: true
  })
  const [files, setFiles] = useState({
    aadhar: null,
    twelfth: null,
    income: null
  })
  const [loading, setLoading] = useState(false)
  const [leadId, setLeadId] = useState(null)

  useEffect(() => {
    // Pre-fill form data from URL parameters
    const name = searchParams.get('name')
    const phone = searchParams.get('phone')
    const leadIdParam = searchParams.get('leadId')

    if (name) {
      setFormData(prev => ({ ...prev, name }))
    }
    if (phone) {
      setFormData(prev => ({ ...prev, phone }))
    }
    if (leadIdParam) {
      setLeadId(leadIdParam)
    }
  }, [searchParams])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  const handleFileChange = (e) => {
    setFiles({
      ...files,
      [e.target.name]: e.target.files[0]
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      // Validate required fields
      if (!formData.name.trim()) {
        alert('Please enter a name')
        setLoading(false)
        return
      }
      if (!formData.email.trim()) {
        alert('Please enter an email')
        setLoading(false)
        return
      }
      if (!formData.phone.trim()) {
        alert('Please enter a phone number')
        setLoading(false)
        return
      }
      if (formData.phone.length < 10 || isNaN(formData.phone)) {
        alert('Please enter a valid phone number (at least 10 digits)')
        setLoading(false)
        return
      }
      if (!formData.address.trim()) {
        alert('Please enter an address')
        setLoading(false)
        return
      }
      if (!formData.family_income) {
        alert('Please select a family income range')
        setLoading(false)
        return
      }

      // Prepare data
      const ageNum = parseInt(formData.age)
      const incomeNum = parseFloat(formData.family_income)

      if (isNaN(ageNum) || ageNum < 18 || ageNum > 25) {
        alert('Please enter a valid age between 18 and 25')
        setLoading(false)
        return
      }

      const data = {
        ...formData,
        age: ageNum,
        family_income: incomeNum
      }

      console.log('Sending candidate data:', data)

      // Create candidate
      const candidateResponse = await axios.post('http://localhost:8000/api/candidates/', data)
      const candidateId = candidateResponse.data.id

      console.log('Candidate created with ID:', candidateId)

      // Upload documents
      const formDataFiles = new FormData()
      formDataFiles.append('candidate', candidateId)
      if (files.aadhar) {
        formDataFiles.append('document_type', 'aadhar')
        formDataFiles.append('file', files.aadhar)
        await axios.post('http://localhost:8000/api/documents/', formDataFiles)
      }
      if (files.twelfth) {
        const formDataTwelfth = new FormData()
        formDataTwelfth.append('candidate', candidateId)
        formDataTwelfth.append('document_type', 'twelfth')
        formDataTwelfth.append('file', files.twelfth)
        await axios.post('http://localhost:8000/api/documents/', formDataTwelfth)
      }
      if (files.income) {
        const formDataIncome = new FormData()
        formDataIncome.append('candidate', candidateId)
        formDataIncome.append('document_type', 'income')
        formDataIncome.append('file', files.income)
        await axios.post('http://localhost:8000/api/documents/', formDataIncome)
      }

      alert('Candidate and documents added successfully!')
      
      // Delete the lead if this was from lead onboarding
      if (leadId) {
        try {
          await axios.delete(`http://localhost:8000/api/leads/${leadId}/`)
          alert('Lead has been successfully onboarded!')
        } catch (deleteError) {
          console.error('Error deleting lead:', deleteError)
          // Don't show error to user as candidate was created successfully
        }
      }
      
      setFormData({
        name: '',
        age: '',
        email: '',
        phone: '',
        address: '',
        twelfth_pass: false,
        family_income: '',
        not_working: true
      })
      setFiles({ aadhar: null, twelfth: null, income: null })
    } catch (error) {
      console.error('Error adding candidate:', error)
      console.error('Error response:', error.response?.data)
      alert('Error adding candidate')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1>Add New Candidate</h1>
      <Card>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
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
                    value={formData.age}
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
                    value={formData.email}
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
                    value={formData.phone}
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
                value={formData.address}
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
                value={formData.skills}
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
                      value={formData.family_income}
                      onChange={handleChange}
                    >
                      <option value="">Select family income range</option>
                      <option value="25000">₹0 - ₹50,000</option>
                      <option value="75000">₹50,000 - ₹1,00,000</option>
                      <option value="150000">₹1,00,000 - ₹2,00,000</option>
                      <option value="250000">₹2,00,000 - ₹3,00,000</option>
                      <option value="400000">₹3,00,000 +</option>
                      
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

            <h3>Upload Documents</h3>
            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Aadhaar Card</Form.Label>
                  <Form.Control
                    type="file"
                    name="aadhar"
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.png"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>12th Marksheet</Form.Label>
                  <Form.Control
                    type="file"
                    name="twelfth"
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.png"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Income Certificate</Form.Label>
                  <Form.Control
                    type="file"
                    name="income"
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.png"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? 'Adding...' : 'Add Candidate'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  )
}

export default AddCandidate