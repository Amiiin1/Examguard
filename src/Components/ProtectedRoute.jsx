import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'

// <ProtectedRoute role="student"> only lets students in.
// Without the role prop, any logged-in user can enter.
export default function ProtectedRoute({ children, role }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (role && user.role !== role) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}