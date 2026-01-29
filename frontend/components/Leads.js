'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { Table, Button, Spinner, Alert } from 'react-bootstrap'

const Leads = () => {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchLeads()
  }, [])

  const fetchLeads = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/leads/')
      setLeads(response.data)
    } catch (error) {
      setError('Error fetching leads')
      console.error('Error fetching leads:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOnboard = async (lead) => {
    // Redirect to add candidate page with pre-filled data
    window.location.href = `/add-candidate?name=${encodeURIComponent(lead.name)}&phone=${encodeURIComponent(lead.phone)}&leadId=${lead.id}`
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await axios.delete(`http://localhost:8000/api/leads/${id}/`)
        setLeads(leads.filter(l => l.id !== id))
      } catch (error) {
        setError('Error deleting lead')
        console.error('Error deleting lead:', error)
      }
    }
  }

  if (loading) {
    return <Spinner animation="border" />
  }

  return (
    <div>
      <h1>Leads</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      <div className="table-responsive">
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>S.No</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead, index) => (
              <tr key={lead.id}>
                <td>{index + 1}</td>
                <td>{lead.name}</td>
                <td>{lead.phone}</td>
                <td>{new Date(lead.created_at).toLocaleDateString()}</td>
                <td>
                  <Button variant="success" size="sm" className="me-2" onClick={() => handleOnboard(lead)}>Onboard</Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(lead.id)}>Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </div>
  )
}

export default Leads