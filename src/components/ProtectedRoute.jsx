import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function CustomerRoute({ children }) {
  const { currentUser } = useAuth()
  if (!currentUser) return <Navigate to="/login" />
  return children
}

export function AdminRoute({ children }) {
  const { currentUser, isAdmin } = useAuth()
  if (!currentUser) return <Navigate to="/admin" />
  if (!isAdmin) return <Navigate to="/admin" />
  return children
}
