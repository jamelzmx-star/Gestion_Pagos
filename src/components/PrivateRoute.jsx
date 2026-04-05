import { Navigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function PrivateRoute({ children, role }) {
  const { currentUser } = useApp()
  if (!currentUser) return <Navigate to="/" replace />
  if (role && currentUser.role !== role) {
    return <Navigate to={currentUser.role === 'admin' ? '/admin/dashboard' : '/employee/daily'} replace />
  }
  return children
}
