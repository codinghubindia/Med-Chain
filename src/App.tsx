import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import Navbar from './components/layout/Navbar'
import LandingPage from './pages/LandingPage'
import AuthForm from './components/auth/AuthForm'
import PatientDashboard from './pages/PatientDashboard'
import DoctorDashboard from './pages/DoctorDashboard'


function App() {
  const { user, profile, loading } = useAuth()
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [showAuth, setShowAuth] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 animate-pulse">Loading MedChain...</p>
          <p className="text-sm text-gray-400 mt-2">This should only take a moment</p>
        </div>
      </div>
    )
  }

  if (showAuth && !user) {
    return (
      <AuthForm
        mode={authMode}
        onToggleMode={() => setAuthMode(prev => prev === 'signin' ? 'signup' : 'signin')}
      />
    )
  }

  if (!user) {
    return <LandingPage onGetStarted={() => setShowAuth(true)} />
  }

  // If profile is still loading, show a quick loading state
  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Routes>
          <Route 
            path="/" 
            element={
              profile.role === 'doctor' ? (
                <Navigate to="/doctor" replace />
              ) : (
                <Navigate to="/patient" replace />
              )
            } 
          />
          <Route 
            path="/patient" 
            element={
              profile.role === 'patient' ? (
                <PatientDashboard />
              ) : (
                <Navigate to="/doctor" replace />
              )
            } 
          />
          <Route 
            path="/doctor" 
            element={
              profile.role === 'doctor' ? (
                <DoctorDashboard />
              ) : (
                <Navigate to="/patient" replace />
              )
            } 
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App