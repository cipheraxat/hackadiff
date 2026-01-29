'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { Row, Col, Card, Button, Spinner, Alert, Table } from 'react-bootstrap'

const BatchSelection = () => {
  const [batch, setBatch] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const selectBatch = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await axios.get('http://localhost:8000/api/candidates/select_batch/')
      setBatch(response.data)
    } catch (error) {
      console.error('Error selecting batch:', error)
      setError(error.response?.data?.error || 'Failed to select batch')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1>Batch Selection</h1>
      <p>Select 30 most similar and relevant eligible candidates for the upcoming training batch.</p>

      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={8}>
              <h5>Intelligent Batch Selection</h5>
              <p>
                Our algorithm uses K-means clustering to select a diverse group of 30 eligible candidates
                based on age, family income, skills, and location similarity. This ensures a balanced
                and representative batch for the training program.
              </p>
            </Col>
            <Col md={4} className="text-end">
              <Button
                variant="primary"
                size="lg"
                onClick={selectBatch}
                disabled={loading}
              >
                {loading ? <Spinner animation="border" size="sm" /> : 'Select New Batch'}
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {error && (
        <Alert variant="danger">
          <strong>Error:</strong> {error}
        </Alert>
      )}

      {batch && (
        <Card>
          <Card.Header>
            <h5>Selected Batch - {batch.batch_size} Candidates</h5>
            <small className="text-muted">
              Total eligible candidates: {batch.total_eligible} |
              Selection criteria: {batch.selection_criteria}
            </small>
          </Card.Header>
          <Card.Body>
            <div className="table-responsive">
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Email</th>
                    <th>Skills</th>
                    <th>Family Income</th>
                    <th>Location</th>
                    <th>Eligible</th>
                  </tr>
                </thead>
                <tbody>
                  {batch.candidates.map((candidate, index) => (
                    <tr key={candidate.id}>
                      <td>{candidate.id}</td>
                      <td>{candidate.name}</td>
                      <td>{candidate.age}</td>
                      <td>{candidate.email}</td>
                      <td>{candidate.skills}</td>
                      <td>₹{candidate.family_income.toLocaleString()}</td>
                      <td>{candidate.address.split(',')[0]}</td>
                      <td>
                        <span className="badge bg-success">{candidate.eligible}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      )}
    </div>
  )
}

export default BatchSelection