import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth.jsx'
import { PrivateRoute } from './components/PrivateRoute'
import { Login } from './components/Login'
import { Layout } from './components/Layout'
import { Dashboard } from './components/Dashboard'
import { WorkOrders } from './components/WorkOrders'
import { Reports } from './components/Reports'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/*"
            element={
              <PrivateRoute>
                <Layout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/owners" element={<div>Proprietários - Em desenvolvimento</div>} />
                    <Route path="/units" element={<div>Unidades - Em desenvolvimento</div>} />
                    <Route path="/areas" element={<div>Áreas Comuns - Em desenvolvimento</div>} />
                    <Route path="/equipment" element={<div>Equipamentos - Em desenvolvimento</div>} />
                    <Route path="/work-orders" element={<WorkOrders />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/settings" element={<div>Configurações - Em desenvolvimento</div>} />
                  </Routes>
                </Layout>
              </PrivateRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
