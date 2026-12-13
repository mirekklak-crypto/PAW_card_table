import { NavLink, Route, Routes } from 'react-router-dom'
import { Container, Nav, Navbar } from 'react-bootstrap'
import StolPage from './pages/StolPage'
import StosyPage from './pages/StosyPage'
import HistoriaPage from './pages/HistoriaPage'

function App() {
  return (
    <>
      <Navbar bg="dark" variant="dark" expand="md" className="mb-4">
        <Container>
          <Navbar.Brand as={NavLink} to="/">
            Card Table
          </Navbar.Brand>
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/" end>
              Stół
            </Nav.Link>
            <Nav.Link as={NavLink} to="/stosy">
              Stosy
            </Nav.Link>
            <Nav.Link as={NavLink} to="/historia">
              Historia
            </Nav.Link>
          </Nav>
        </Container>
      </Navbar>

      <Container>
        <Routes>
          <Route path="/" element={<StolPage />} />
          <Route path="/stosy" element={<StosyPage />} />
          <Route path="/historia" element={<HistoriaPage />} />
        </Routes>
      </Container>
    </>
  )
}

export default App