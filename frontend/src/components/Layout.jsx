import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FaBars, FaTimes, FaSignOutAlt, FaUser, FaBell } from 'react-icons/fa'
import Sidebar from './Sidebar'
import ThemeToggle from './ThemeToggle'
import NotificationBell from './NotificationBell'

const Layout = ({ children, showSidebar = false, activeTab, setActiveTab }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleProfileClick = () => {
    if (setActiveTab) {
      setActiveTab('profile')
    }
  }

  const photoUrl = user?.profilePhoto 
    ? `http://localhost:5000/uploads/profiles/${user.profilePhoto}`
    : null

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex transition-colors duration-200">
      {/* Sidebar for Desktop - Only show on dashboard pages */}
      {showSidebar && (
        <div className="hidden lg:block fixed left-0 top-0 h-screen">
          <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        </div>
      )}

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && showSidebar && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          ></div>
          <div className="fixed left-0 top-0 h-screen w-64 z-50 lg:hidden">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
          </div>
        </>
      )}

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col ${showSidebar ? 'lg:ml-64' : ''}`}>
        {/* Top Navigation */}
        <nav className="bg-white dark:bg-gray-800 shadow-sm fixed w-full z-30 transition-colors duration-200" style={{ left: showSidebar ? '256px' : '0', width: showSidebar ? 'calc(100% - 256px)' : '100%' }}>
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              {/* Logo & Menu Button */}
              <div className="flex items-center space-x-4">
                {showSidebar && (
                  <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white lg:hidden"
                  >
                    {sidebarOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
                  </button>
                )}
                {!showSidebar && (
                  <Link to="/" className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shadow-lg">
                      <span className="text-white font-bold text-lg">MB</span>
                    </div>
                    <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent hidden sm:block">
                      MiniBank
                    </span>
                  </Link>
                )}
              </div>

              {/* Right Side */}
              <div className="flex items-center space-x-4">
                {/* Theme Toggle */}
                <ThemeToggle />

                {/* Notifications Bell */}
                <NotificationBell />

                {/* User Menu - Clickable to open profile */}
                <button
                  onClick={handleProfileClick}
                  className="flex items-center space-x-3 bg-gray-50 dark:bg-gray-700 rounded-lg px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 transition cursor-pointer"
                  title="Voir mon profil"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-sm">
                    {photoUrl ? (
                      <img 
                        src={photoUrl} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          console.error('Failed to load image:', photoUrl)
                          e.target.style.display = 'none'
                        }}
                      />
                    ) : (
                      <FaUser className="text-white text-sm" />
                    )}
                  </div>
                  <div className="hidden md:block">
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user?.role}</p>
                  </div>
                </button>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="p-2 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                  title="Déconnexion"
                >
                  <FaSignOutAlt size={20} />
                </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <div className="pt-16 flex-1">
          {children}
        </div>
      </div>
    </div>
  )
}

export default Layout
