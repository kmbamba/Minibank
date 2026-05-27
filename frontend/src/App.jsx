import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { NotificationProvider } from './context/NotificationContext'
import PrivateRoute from './components/PrivateRoute'

// Pages
import Home from './pages/Home'
import Login from './pages/Login'
import AgentDashboard from './pages/AgentDashboard'
import DistributorDashboard from './pages/DistributorDashboard'
import ClientDashboard from './pages/ClientDashboard'
import NotFound from './pages/NotFound'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <Router>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
              <Routes>
                {/* Public routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />

                {/* Protected routes */}
                <Route
                  path="/agent/dashboard"
                  element={
                    <PrivateRoute allowedRoles={['agent']}>
                      <AgentDashboard />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/distributor/dashboard"
                  element={
                    <PrivateRoute allowedRoles={['distributor']}>
                      <DistributorDashboard />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/client/dashboard"
                  element={
                    <PrivateRoute allowedRoles={['client']}>
                      <ClientDashboard />
                    </PrivateRoute>
                  }
                />

                {/* 404 */}
                <Route path="/404" element={<NotFound />} />
                <Route path="*" element={<Navigate to="/404" replace />} />
              </Routes>

              {/* Toast notifications */}
              <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
              />
            </div>
          </Router>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
