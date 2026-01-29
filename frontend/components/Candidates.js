'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { Table, Button, Spinner, Alert } from 'react-bootstrap'
import Link from 'next/link'

const Candidates = () => {
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchCandidates()
  }, [])

  const fetchCandidates = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/candidates/')
      setCandidates(response.data)
    } catch (error) {
      setError('Error fetching candidates')
      console.error('Error fetching candidates:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this candidate?')) {
      try {
        await axios.delete(`http://localhost:8000/api/candidates/${id}/`)
        setCandidates(candidates.filter(c => c.id !== id))
      } catch (error) {
        setError('Error deleting candidate')
        console.error('Error deleting candidate:', error)
      }
    }
  }

  const handleValidate = async (id) => {
    try {
      await axios.post(`http://localhost:8000/api/candidates/${id}/validate_eligibility/`)
      // Refresh the list
      fetchCandidates()
    } catch (error) {
      setError('Error validating eligibility')
      console.error('Error validating eligibility:', error)
    }
  }

  if (loading) {
    return <Spinner animation="border" />
  }

  return (
    <div>
      <h1>Candidates</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      <div className="mb-3">
        <Button as={Link} href="/add-candidate">Add New Candidate</Button>
      </div>
      <div className="table-responsive">
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>S.No</th>
              <th>Name</th>
              <th>Age</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Address</th>
              <th>Skills</th>
              <th>Eligible</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((candidate, index) => (
              <tr key={candidate.id}>
                <td>{index + 1}</td>
                <td>{candidate.name}</td>
                <td>{candidate.age}</td>
                <td>{candidate.email}</td>
                <td>{candidate.phone}</td>
                <td>{candidate.address}</td>
                <td>{candidate.skills}</td>
                <td>{candidate.eligible}</td>
                <td>
                  <Button as={Link} href={`/candidates/${candidate.id}`} variant="info" size="sm" className="me-2">View</Button>
                  <Button variant="warning" size="sm" className="me-2" onClick={() => handleValidate(candidate.id)}>Validate</Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(candidate.id)}>Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </div>
  )
}

export default Candidates