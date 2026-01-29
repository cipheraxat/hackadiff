'use client'

import Link from 'next/link'
import { Navbar, Nav, Container } from 'react-bootstrap'

const NavigationBar = () => {
  return (
    <Navbar expand="lg" className="navbar">
      <Container>
        <Navbar.Brand as={Link} href="/">
          <img src="/magicbus-logo.png" alt="Magic Bus Logo" />
          Magic 30 Onboarding
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} href="/">Dashboard</Nav.Link>
            <Nav.Link as={Link} href="/candidates">Candidates</Nav.Link>
            <Nav.Link as={Link} href="/leads">Leads</Nav.Link>
            <Nav.Link as={Link} href="/batch-selection">Batch Selection</Nav.Link>
            <Nav.Link as={Link} href="/add-candidate">Add Candidate</Nav.Link>
            <Nav.Link as={Link} href="/documents">Documents</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}

export default NavigationBar