import { useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { 
  FaHome, 
  FaUsers, 
  FaExchangeAlt, 
  FaChartLine, 
  FaWallet,
  FaMoneyBillWave,
  FaHistory,
  FaCog,
  FaUserCircle,
  FaChartBar
} from 'react-icons/fa'

const Sidebar = ({ activeTab, setActiveTab }) => {
  const { user } = useAuth()
  const location = useLocation()

  const getLinkClass = (tabName) => {
    const baseClass = "flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer"
    if (activeTab === tabName) {
      return `${baseClass} bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg`
    }
    return `${baseClass} text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-400`
  }

  // Menu items based on role
  const getMenuItems = () => {
    if (user?.role === 'agent') {
      return [
        { tab: 'overview', icon: FaHome, label: 'Tableau de bord', key: 'dashboard' },
        { tab: 'users', icon: FaUsers, label: 'Utilisateurs', key: 'users' },
        { tab: 'transactions', icon: FaExchangeAlt, label: 'Transactions', key: 'transactions' },
        { tab: 'statistics', icon: FaChartBar, label: 'Statistiques', key: 'statistics' },
        { tab: 'profile', icon: FaUserCircle, label: 'Mon Profil', key: 'profile' },
      ]
    }

    if (user?.role === 'distributor') {
      return [
        { tab: 'overview', icon: FaHome, label: 'Tableau de bord', key: 'dashboard' },
        { tab: 'deposit', icon: FaMoneyBillWave, label: 'Dépôt', key: 'deposit' },
        { tab: 'withdrawal', icon: FaWallet, label: 'Retrait', key: 'withdrawal' },
        { tab: 'transactions', icon: FaHistory, label: 'Historique', key: 'transactions' },
        { tab: 'statistics', icon: FaChartBar, label: 'Statistiques', key: 'statistics' },
        { tab: 'profile', icon: FaUserCircle, label: 'Mon Profil', key: 'profile' },
      ]
    }

    if (user?.role === 'client') {
      return [
        { tab: 'overview', icon: FaHome, label: 'Tableau de bord', key: 'dashboard' },
        { tab: 'transfer', icon: FaExchangeAlt, label: 'Transfert', key: 'transfer' },
        { tab: 'transactions', icon: FaHistory, label: 'Historique', key: 'transactions' },
        { tab: 'statistics', icon: FaChartBar, label: 'Statistiques', key: 'statistics' },
        { tab: 'profile', icon: FaUserCircle, label: 'Mon Profil', key: 'profile' },
      ]
    }

    return [
      { tab: 'overview', icon: FaHome, label: 'Accueil', key: 'home' }
    ]
  }

  const menuItems = getMenuItems()

  return (
    <aside className="w-64 bg-white dark:bg-gray-800 shadow-lg h-full flex flex-col transition-colors duration-200">
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-xl">MB</span>
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              MiniBank
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user?.role}</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => (
          <button
            key={item.key}
            onClick={() => setActiveTab(item.tab)}
            className={getLinkClass(item.tab)}
          >
            <item.icon className="text-xl" />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* User Info Section */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-800 rounded-lg transition-colors duration-200">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold">
            {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {user?.accountNumber}
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
