import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { usersAPI, transactionsAPI } from '../services/api'
import { toast } from 'react-toastify'
import Layout from '../components/Layout'
import UsersList from '../components/UsersList'
import CreateUserModal from '../components/CreateUserModal'
import CreditDistributorModal from '../components/CreditDistributorModal'
import TransactionsList from '../components/TransactionsList'
import ProfilePhotoUpload from '../components/ProfilePhotoUpload'
import ChangePasswordModal from '../components/ChangePasswordModal'
import AnalyticsDashboard from '../components/AnalyticsDashboard'
import ExportButton from '../components/ExportButton'
import { exportTransactionsToPDF, exportTransactionsToExcel, exportUsersToPDF, exportUsersToExcel } from '../utils/exportUtils'
import { 
  FaUsers, 
  FaUserPlus, 
  FaExchangeAlt, 
  FaChartBar,
  FaUserTie,
  FaStore,
  FaUserFriends,
  FaSearch,
  FaUserCircle,
  FaChartLine,
  FaMoneyBillWave,
  FaLock
} from 'react-icons/fa'

const AgentDashboard = () => {
  const { user, updateUser } = useAuth()
  const [users, setUsers] = useState([])
  const [transactions, setTransactions] = useState([])
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAgents: 0,
    totalDistributors: 0,
    totalClients: 0,
    totalTransactions: 0,
  })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showCreditModal, setShowCreditModal] = useState(false)
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [showPhotoUpload, setShowPhotoUpload] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [usersRes, transactionsRes] = await Promise.all([
        usersAPI.getAll(),
        transactionsAPI.getAll({ limit: 1000 })
      ])
      
      const usersData = usersRes.data.users || []
      setUsers(usersData)
      setTransactions(transactionsRes.data.transactions || [])
      
      // Calculate stats
      setStats({
        totalUsers: usersData.length,
        totalAgents: usersData.filter(u => u.role === 'agent').length,
        totalDistributors: usersData.filter(u => u.role === 'distributor').length,
        totalClients: usersData.filter(u => u.role === 'client').length,
        totalTransactions: transactionsRes.data.total || 0,
      })
    } catch (error) {
      toast.error('Erreur lors du chargement des données')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateSuccess = () => {
    loadData()
    setShowCreateModal(false)
  }

  const handleCreditSuccess = () => {
    loadData()
    setShowCreditModal(false)
  }

  const handlePhotoUpdate = (filename) => {
    updateUser({ ...user, profilePhoto: filename })
  }

  const filteredUsers = users.filter(u => {
    const matchesSearch = 
      u.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.phoneNumber?.includes(searchTerm) ||
      u.accountNumber?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesRole = roleFilter === 'all' || u.role === roleFilter
    
    return matchesSearch && matchesRole
  })

  if (loading) {
    return (
      <Layout showSidebar={true} activeTab={activeTab} setActiveTab={setActiveTab}>
        <div className="flex items-center justify-center h-screen">
          <div className="spinner"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout showSidebar={true} activeTab={activeTab} setActiveTab={setActiveTab}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Tableau de bord Agent 🎯
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Gérez tous les utilisateurs et transactions</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md border-l-4 border-blue-600">
            <div className="flex items-center justify-between mb-2">
              <FaUsers className="text-blue-600 text-2xl" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalUsers}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Total utilisateurs</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md border-l-4 border-purple-600">
            <div className="flex items-center justify-between mb-2">
              <FaUserTie className="text-purple-600 text-2xl" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalAgents}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Agents</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md border-l-4 border-orange-600">
            <div className="flex items-center justify-between mb-2">
              <FaStore className="text-orange-600 text-2xl" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalDistributors}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Distributeurs</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md border-l-4 border-green-600">
            <div className="flex items-center justify-between mb-2">
              <FaUserFriends className="text-green-600 text-2xl" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalClients}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Clients</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md border-l-4 border-pink-600">
            <div className="flex items-center justify-between mb-2">
              <FaExchangeAlt className="text-pink-600 text-2xl" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalTransactions}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Transactions</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-5 gap-4 mb-8">
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl p-6 shadow-lg hover:shadow-xl transition text-left"
          >
            <FaUserPlus className="text-3xl mb-3" />
            <h3 className="text-xl font-bold mb-1">Créer utilisateur</h3>
            <p className="text-blue-100 text-sm">Nouveau compte</p>
          </button>

          <button
            onClick={() => setShowCreditModal(true)}
            className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl p-6 shadow-lg hover:shadow-xl transition text-left"
          >
            <FaMoneyBillWave className="text-3xl mb-3" />
            <h3 className="text-xl font-bold mb-1">Créditer distributeur</h3>
            <p className="text-green-100 text-sm">Approvisionner</p>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className="bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl p-6 shadow-lg hover:shadow-xl transition text-left"
          >
            <FaUsers className="text-3xl mb-3" />
            <h3 className="text-xl font-bold mb-1">Gérer les utilisateurs</h3>
            <p className="text-purple-100 text-sm">Voir et modifier les comptes</p>
          </button>

          <button
            onClick={() => setActiveTab('transactions')}
            className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl p-6 shadow-lg hover:shadow-xl transition text-left"
          >
            <FaChartBar className="text-3xl mb-3" />
            <h3 className="text-xl font-bold mb-1">Transactions</h3>
            <p className="text-green-100 text-sm">Historique complet</p>
          </button>

          <button
            onClick={() => setActiveTab('statistics')}
            className="bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl p-6 shadow-lg hover:shadow-xl transition text-left"
          >
            <FaChartLine className="text-3xl mb-3" />
            <h3 className="text-xl font-bold mb-1">Statistiques</h3>
            <p className="text-purple-100 text-sm">Graphiques et analyses</p>
          </button>
        </div>

        {/* Content Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          {activeTab === 'overview' && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Activité récente</h3>
              <TransactionsList transactions={transactions.slice(0, 10)} onUpdate={loadData} />
            </div>
          )}

          {activeTab === 'users' && (
            <div>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Gestion des utilisateurs</h3>
                <div className="flex gap-3">
                  <ExportButton
                    label="Exporter"
                    onExportPDF={() => exportUsersToPDF(filteredUsers, user)}
                    onExportExcel={() => exportUsersToExcel(filteredUsers)}
                  />
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="btn-primary"
                  >
                    <FaUserPlus className="inline mr-2" />
                    Créer un utilisateur
                  </button>
                </div>
              </div>

              {/* Filters */}
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div className="relative">
                  <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                  <input
                    type="text"
                    placeholder="Rechercher par nom, téléphone, compte..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-field pl-12"
                  />
                </div>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="input-field"
                >
                  <option value="all">Tous les rôles</option>
                  <option value="agent">Agents</option>
                  <option value="distributor">Distributeurs</option>
                  <option value="client">Clients</option>
                </select>
              </div>

              <UsersList users={filteredUsers} onUpdate={loadData} />
            </div>
          )}

          {activeTab === 'transactions' && (
            <div>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Historique des transactions</h3>
                <ExportButton
                  label="Exporter"
                  onExportPDF={() => exportTransactionsToPDF(transactions, user)}
                  onExportExcel={() => exportTransactionsToExcel(transactions, user)}
                />
              </div>
              <TransactionsList transactions={transactions} onUpdate={loadData} />
            </div>
          )}

          {activeTab === 'statistics' && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">📊 Statistiques et Analyses</h3>
              <AnalyticsDashboard transactions={transactions} users={users} role="agent" />
            </div>
          )}

          {activeTab === 'profile' && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Mon profil</h3>
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                {/* Photo de profil - Version inline */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-200">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Photo de profil</h4>
                  <div className="flex flex-col items-center">
                    <div className="relative mb-4">
                      {user?.profilePhoto ? (
                        <img
                          src={`http://localhost:5000/uploads/profiles/${user.profilePhoto}`}
                          alt="Profile"
                          className="w-32 h-32 rounded-full object-cover border-4 border-purple-200 dark:border-purple-800"
                        />
                      ) : (
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white text-4xl font-bold border-4 border-purple-200 dark:border-purple-800">
                          {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => setShowPhotoUpload(true)}
                      className="bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition"
                    >
                      Changer la photo
                    </button>
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 transition-colors duration-200">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Informations personnelles</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Nom complet</p>
                      <p className="font-medium text-gray-900 dark:text-white">{user?.firstName} {user?.lastName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Rôle</p>
                      <span className="inline-block bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 px-3 py-1 rounded-full text-sm font-semibold capitalize">
                        {user?.role}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Téléphone</p>
                      <p className="font-medium text-gray-900 dark:text-white">{user?.phoneNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Email</p>
                      <p className="font-medium text-gray-900 dark:text-white">{user?.email || 'Non renseigné'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Numéro de compte</p>
                      <p className="font-mono font-medium text-gray-900 dark:text-white">{user?.accountNumber}</p>
                    </div>
                  </div>
                  
                  {/* Bouton Changer mot de passe */}
                  <div className="mt-6">
                    <button
                      onClick={() => setShowChangePassword(true)}
                      className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition flex items-center justify-center"
                    >
                      <FaLock className="mr-2" />
                      Changer le mot de passe
                    </button>
                  </div>
                </div>
              </div>

              {/* Section 2FA - SUPPRIMÉE */}
            </div>
          )}
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <CreateUserModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleCreateSuccess}
        />
      )}

      {/* Credit Distributor Modal */}
      {showCreditModal && (
        <CreditDistributorModal
          onClose={() => setShowCreditModal(false)}
          onSuccess={handleCreditSuccess}
        />
      )}

      {/* Change Password Modal */}
      {showChangePassword && (
        <ChangePasswordModal
          onClose={() => setShowChangePassword(false)}
          onSuccess={() => {
            toast.success('Mot de passe changé ! Reconnectez-vous.')
          }}
        />
      )}

      {/* Photo Upload Modal */}
      {showPhotoUpload && (
        <ProfilePhotoUpload
          currentPhoto={user?.profilePhoto}
          onPhotoUpdate={handlePhotoUpdate}
          onClose={() => setShowPhotoUpload(false)}
        />
      )}
    </Layout>
  )
}

export default AgentDashboard
