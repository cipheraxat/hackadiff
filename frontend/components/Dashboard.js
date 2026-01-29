'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { Row, Col, Card, Spinner } from 'react-bootstrap'
import { Bar, Pie } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement)

const Dashboard = () => {
  const [candidates, setCandidates] = useState([])
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)

  const formatDocType = (type) => {
    const formats = {
      "aadhar": "Aadhaar",
      "12th_marksheet": "12th Marksheet",
      "income_certificate": "Income Certificate"
    };
    return formats[type] || type;
  };

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [candidatesRes, documentsRes] = await Promise.all([
        axios.get('http://localhost:8000/api/candidates/'),
        axios.get('http://localhost:8000/api/documents/')
      ])
      setCandidates(candidatesRes.data)
      setDocuments(documentsRes.data)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <Spinner animation="border" />
  }

  const totalCandidates = candidates.length
  const eligibleCandidates = candidates.filter(c => c.eligible === "Yes").length
  const totalDocuments = documents.length
  const verifiedDocuments = documents.filter(d => d.verified).length

  const ageData = candidates.reduce((acc, c) => {
    acc[c.age] = (acc[c.age] || 0) + 1
    return acc
  }, {})

  const ages = Object.keys(ageData).sort((a, b) => a - b)
  const ageChartData = {
    labels: ages,
    datasets: [{
      label: 'Number of Candidates',
      data: ages.map(age => ageData[age]),
      backgroundColor: [
        'rgba(255, 99, 132, 0.8)',
        'rgba(54, 162, 235, 0.8)',
        'rgba(255, 206, 86, 0.8)',
        'rgba(75, 192, 192, 0.8)',
        'rgba(153, 102, 255, 0.8)',
        'rgba(255, 159, 64, 0.8)',
        'rgba(199, 199, 199, 0.8)',
        'rgba(83, 102, 255, 0.8)',
      ],
      hoverBackgroundColor: [
        'rgba(255, 99, 132, 1)',
        'rgba(54, 162, 235, 1)',
        'rgba(255, 206, 86, 1)',
        'rgba(75, 192, 192, 1)',
        'rgba(153, 102, 255, 1)',
        'rgba(255, 159, 64, 1)',
        'rgba(199, 199, 199, 1)',
        'rgba(83, 102, 255, 1)',
      ],
      borderColor: [
        'rgba(255, 99, 132, 1)',
        'rgba(54, 162, 235, 1)',
        'rgba(255, 206, 86, 1)',
        'rgba(75, 192, 192, 1)',
        'rgba(153, 102, 255, 1)',
        'rgba(255, 159, 64, 1)',
        'rgba(199, 199, 199, 1)',
        'rgba(83, 102, 255, 1)',
      ],
      borderWidth: 2,
      borderRadius: 8,
      borderSkipped: false,
    }],
  }

  const ageChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Candidate Age Distribution',
        font: {
          size: 18,
          weight: 'bold',
        },
        padding: {
          top: 10,
          bottom: 30,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: 'rgba(255,255,255,0.5)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: function(context) {
            return `Age ${context.label}: ${context.parsed.y} candidates`;
          },
        },
      },
    },
    animation: {
      duration: 2500,
      easing: 'easeInOutQuart',
      delay: function(context) {
        return context.dataIndex * 200;
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 12,
          },
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0,0,0,0.1)',
        },
        ticks: {
          font: {
            size: 12,
          },
          stepSize: 1,
        },
      },
    },
    interaction: {
      intersect: false,
      mode: 'index',
    },
  }

  const documentTypeData = documents.reduce((acc, d) => {
    acc[d.document_type] = (acc[d.document_type] || 0) + 1
    return acc
  }, {})

  const documentTypes = Object.keys(documentTypeData)
  const formattedDocumentTypes = documentTypes.map(type => formatDocType(type))
  const docTypeChartData = {
    labels: formattedDocumentTypes,
    datasets: [{
      label: 'Number of Documents',
      data: documentTypes.map(type => documentTypeData[type]),
      backgroundColor: [
        'rgba(255, 99, 132, 0.8)',
        'rgba(54, 162, 235, 0.8)',
        'rgba(255, 206, 86, 0.8)',
      ],
      borderColor: [
        'rgba(255, 99, 132, 1)',
        'rgba(54, 162, 235, 1)',
        'rgba(255, 206, 86, 1)',
      ],
      borderWidth: 2,
      borderRadius: 8,
      borderSkipped: false,
    }],
  }

  const docTypeChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Document Types Distribution',
        font: {
          size: 18,
          weight: 'bold',
        },
        padding: {
          top: 10,
          bottom: 30,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: 'rgba(255,255,255,0.5)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: function(context) {
            return `${context.label}: ${context.parsed.y} documents`;
          },
        },
      },
    },
    animation: {
      duration: 2500,
      easing: 'easeInOutQuart',
      delay: function(context) {
        return context.dataIndex * 200;
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 12,
          },
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0,0,0,0.1)',
        },
        ticks: {
          font: {
            size: 12,
          },
          stepSize: 1,
        },
      },
    },
  }

  const verificationData = documents.reduce((acc, d) => {
    acc[d.verified ? 'Verified' : 'Unverified'] = (acc[d.verified ? 'Verified' : 'Unverified'] || 0) + 1
    return acc
  }, {})

  const verificationChartData = {
    labels: ['Verified', 'Unverified'],
    datasets: [{
      data: [verificationData.Verified || 0, verificationData.Unverified || 0],
      backgroundColor: [
        'rgba(75, 192, 192, 0.8)',
        'rgba(255, 99, 132, 0.8)',
      ],
      borderColor: [
        'rgba(75, 192, 192, 1)',
        'rgba(255, 99, 132, 1)',
      ],
      borderWidth: 2,
    }],
  }

  const verificationChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: {
            size: 14,
          },
          usePointStyle: true,
        },
      },
      title: {
        display: true,
        text: 'Document Verification Status',
        font: {
          size: 18,
          weight: 'bold',
        },
        padding: {
          top: 10,
          bottom: 30,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: 'rgba(255,255,255,0.5)',
        borderWidth: 1,
        cornerRadius: 8,
        callbacks: {
          label: function(context) {
            return `${context.label}: ${context.parsed} documents`;
          },
        },
      },
    },
    animation: {
      duration: 2000,
      easing: 'easeInOutQuart',
    },
  }

  return (
    <div>
      <div className="hero-section">
        <h1>Empowering Youth Through Education & Skills</h1>
        <p>Transforming lives from childhood to livelihood, one candidate at a time.</p>
      </div>
      <h2 className="text-center mb-4">Our Impact</h2>
      <Row className="mb-4">
        <Col md={3}>
          <div className="stats-card">
            <h3>{totalCandidates}</h3>
            <p>Total Candidates</p>
          </div>
        </Col>
        <Col md={3}>
          <div className="stats-card">
            <h3>{eligibleCandidates}</h3>
            <p>Eligible Candidates</p>
          </div>
        </Col>
        <Col md={3}>
          <div className="stats-card">
            <h3>{totalDocuments}</h3>
            <p>Total Documents</p>
          </div>
        </Col>
        <Col md={3}>
          <div className="stats-card">
            <h3>{verifiedDocuments}</h3>
            <p>Verified Documents</p>
          </div>
        </Col>
      </Row>
      <Row>
        <Col md={6}>
          <Card>
            <Card.Header>Candidate Age Distribution</Card.Header>
            <Card.Body>
              <Bar data={ageChartData} options={ageChartOptions} />
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card>
            <Card.Header>Document Types Distribution</Card.Header>
            <Card.Body>
              <Bar data={docTypeChartData} options={docTypeChartOptions} />
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Row className="mt-4">
        <Col md={6}>
          <Card>
            <Card.Header>Document Verification Status</Card.Header>
            <Card.Body>
              <Pie data={verificationChartData} options={verificationChartOptions} />
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card>
            <Card.Header>Recent Documents</Card.Header>
            <Card.Body>
              <div className="table-responsive">
                <table className="table table-striped">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Candidate</th>
                      <th>Verified</th>
                      <th>Uploaded</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.slice(-5).map(document => (
                      <tr key={document.id}>
                        <td>{formatDocType(document.document_type)}</td>
                        <td>{document.candidate_name}</td>
                        <td>{document.verified ? 'Yes' : 'No'}</td>
                        <td>{new Date(document.uploaded_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard