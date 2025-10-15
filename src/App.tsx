import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'

// Import all routes
import {
  Login,
  ActivateInvite,
  UserDashboard,
  UserProfile,
  UserPayments,
  UserHistory,
  UserHelp,
  AdminDashboard,
  AdminUsers,
  ValidationQueue,
  AdminReports,
  AdminSettings,
  AdminTickets,
  AdminImports
} from './routes'

// Layout components
import { UserLayout, AdminLayout } from './components'

// Componente de ruta protegida
const ProtectedRoute: React.FC<{ 
  children: React.ReactNode; 
  requiredRole?: 'USER' | 'ADMIN' 
}> = ({ children, requiredRole }) => {
  const { user, isAuthenticated } = useAuth()
  
  if (!isAuthenticated || !user) {
    return <Navigate to="/auth/login" replace />
  }
  
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />
  }
  
  return <>{children}</>
}

function App() {
  const { isAuthenticated, user } = useAuth()

  return (
    <Router>
      <div className="min-h-screen bg-light">
        <Routes>
          {/* Rutas de autenticación */}
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/activate" element={<ActivateInvite />} />
          
          {/* Redirección del root */}
          <Route path="/" element={
            isAuthenticated ? (
              user?.role === 'ADMIN' ? 
                <Navigate to="/a" replace /> : 
                <Navigate to="/u" replace />
            ) : (
              <Navigate to="/auth/login" replace />
            )
          } />
          
          {/* Rutas de usuario */}
          <Route path="/u" element={
            <ProtectedRoute requiredRole="USER">
              <UserLayout />
            </ProtectedRoute>
          }>
            <Route index element={<UserDashboard />} />
            <Route path="profile" element={<UserProfile />} />
            <Route path="payments" element={<UserPayments />} />
            <Route path="history" element={<UserHistory />} />
            <Route path="help" element={<UserHelp />} />
          </Route>
          
          {/* Rutas de administrador */}
          <Route path="/a" element={
            <ProtectedRoute requiredRole="ADMIN">
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="queue" element={<ValidationQueue />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="tickets" element={<AdminTickets />} />
            <Route path="imports" element={<AdminImports />} />
          </Route>
          
          {/* Ruta por defecto */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App