import { Routes, Route, Navigate } from 'react-router-dom'
import { useApp } from './context/AppContext'
import ToastContainer from './components/Toast'
import PrivateRoute from './components/PrivateRoute'

import Login from './pages/Login'
import Dashboard from './pages/admin/Dashboard'
import Users from './pages/admin/Users'
import Loans from './pages/admin/Loans'
import Finance from './pages/admin/Finance'
import Export from './pages/admin/Export'
import EmployeeDaily from './pages/employee/Daily'
import EmployeeLoans from './pages/employee/Loans'

export default function App() {
  const { currentUser } = useApp()
  return (
    <>
      <Routes>
        <Route path="/" element={
          currentUser
            ? <Navigate to={currentUser.role === 'admin' ? '/admin/dashboard' : '/employee/daily'} replace />
            : <Login />
        } />
        <Route path="/admin/dashboard" element={<PrivateRoute role="admin"><Dashboard /></PrivateRoute>} />
        <Route path="/admin/users"     element={<PrivateRoute role="admin"><Users /></PrivateRoute>} />
        <Route path="/admin/loans"     element={<PrivateRoute role="admin"><Loans /></PrivateRoute>} />
        <Route path="/admin/finance"   element={<PrivateRoute role="admin"><Finance /></PrivateRoute>} />
        <Route path="/admin/export"    element={<PrivateRoute role="admin"><Export /></PrivateRoute>} />
        <Route path="/employee/daily"  element={<PrivateRoute role="employee"><EmployeeDaily /></PrivateRoute>} />
        <Route path="/employee/loans"  element={<PrivateRoute role="employee"><EmployeeLoans /></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
    </>
  )
}
