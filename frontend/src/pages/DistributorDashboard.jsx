import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { accountsAPI, transactionsAPI } from '../services/api'
import { toast } from 'react-toastify'
import Layout from '../components/Layout'
import TransactionForm from '../components/TransactionForm'
import TransactionsList from '../components/TransactionsList'
import ProfilePhotoUpload from '../components/ProfilePhotoUpload'
import ChangePasswordModal from '../components/ChangePasswordModal'
import AnalyticsDashboard from '../components/AnalyticsDashboard'
import ExportButton from '../components/ExportButton'
import { exportTransactionsToPDF, exportTransactionsToExcel } from '../utils/exportUtils'
import { FaWallet, FaGift, FaArrowDown, FaArrowUp, FaHistory, FaChartLine, FaUserCircle, FaLock } from 'react-icons/fa'

const DistributorDashboard = () => {
  const { user, updateUser } = useAuth()
  const [balance, setBalance] = useState(null)
  const [bonusBalance, setBonusBalance] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [showPhotoUpload, setShowPhotoUpload] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [balanceRes, transactionsRes] = await Promise.all([
        accountsAPI.getBalance(),
        transactionsAPI.getAll({ limit: 1000 })
      ])
      
      setBalance(balanceRes.data.balance)
      setBonusBalance(balanceRes.data.bonusBalance || 0)
      setTransactions(transactionsRes.data.transactions || [])
    } catch (error) {
      toast.error('Erreur lors du chargement des données')
    } finally {
      setLoading(false)
    }
  }

  const handleOperationSuccess = () => {
    loadData()
    setActiveTab('overview')
  }

  const handlePhotoUpdate = (filename) => {
    updateUser({ ...user, profilePhoto: filename })
  }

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
            Espace Distributeur 💼
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Gérez vos opérations et suivez vos commissions</p>
        </div>

        {/* Balance Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Main Balance */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 dark:from-gray-700 dark:to-gray-800 rounded-2xl p-8 text-white shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <FaWallet className="text-2xl" />
              </div>
              <span className="text-blue-100 dark:text-gray-300 text-sm">Solde principal</span>
            </div>
            <h2 className="text-4xl font-bold mb-2">
              {balance?.toLocaleString()} FCFA
            </h2>
            <p className="text-blue-100 dark:text-gray-300 text-sm">Compte: {user?.accountNumber}</p>
          </div>

          {/* Bonus Balance */}
          <div className="bg-gradient-to-br from-green-600 to-green-800 dark:from-gray-700 dark:to-gray-800 rounded-2xl p-8 text-white shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <FaGift className="text-2xl" />
              </div>
              <span className="text-green-100 dark:text-gray-300 text-sm">Commissions (1%)</span>
            </div>
            <h2 className="text-4xl font-bold mb-2">
              {bonusBalance?.toLocaleString()} FCFA
            </h2>
            <p className="text-green-100 dark:text-gray-300 text-sm">Bonus accumulés</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-2">
              <FaChartLine className="text-blue-600 text-2xl" />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {transactions.length}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Transactions</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-2">
              <FaArrowDown className="text-green-600 text-2xl" />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {transactions.filter(t => t.type === 'deposit').length}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Dépôts</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-2">
              <FaArrowUp className="text-orange-600 text-2xl" />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {transactions.filter(t => t.type === 'withdrawal').length}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Retraits</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-2">
              <FaGift className="text-purple-600 text-2xl" />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {bonusBalance?.toLocaleString() || 0} FCFA
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Bonus gagnés</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <button
            onClick={() => setActiveTab('deposit')}
            className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl p-6 shadow-lg hover:shadow-xl transition text-left"
          >
            <FaArrowDown className="text-3xl mb-3" />
            <h3 className="text-xl font-bold mb-1">Dépôt</h3>
            <p className="text-green-100 text-sm">Créditer un compte client</p>
          </button>

          <button
            onClick={() => setActiveTab('withdrawal')}
            className="bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-xl p-6 shadow-lg hover:shadow-xl transition text-left"
          >
            <FaArrowUp className="text-3xl mb-3" />
            <h3 className="text-xl font-bold mb-1">Retrait</h3>
            <p className="text-orange-100 text-sm">Effectuer un retrait</p>
          </button>

          <button
            onClick={() => setActiveTab('transactions')}
            className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl p-6 shadow-lg hover:shadow-xl transition text-left"
          >
            <FaHistory className="text-3xl mb-3" />
            <h3 className="text-xl font-bold mb-1">Historique</h3>
            <p className="text-blue-100 text-sm">Voir toutes les transactions</p>
          </button>

          <button
            onClick={() => setActiveTab('statistics')}
            className="bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl p-6 shadow-lg hover:shadow-xl transition text-left"
          >
            <FaChartLine className="text-3xl mb-3" />
            <h3 className="text-xl font-bold mb-1">Statistiques</h3>
            <p className="text-purple-100 text-sm">Mes performances</p>
          </button>
        </div>

        {/* Content Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          {activeTab === 'overview' && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Transactions récentes</h3>
              <TransactionsList transactions={transactions.slice(0, 10)} onUpdate={loadData} />
            </div>
          )}

          {activeTab === 'deposit' && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Effectuer un dépôt</h3>
              <TransactionForm type="deposit" onSuccess={handleOperationSuccess} />
            </div>
          )}

          {activeTab === 'withdrawal' && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Effectuer un retrait</h3>
              <TransactionForm type="withdrawal" onSuccess={handleOperationSuccess} />
            </div>
          )}

          {activeTab === 'transactions' && (
            <div>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Historique complet</h3>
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
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">📊 Mes Statistiques</h3>
              <AnalyticsDashboard transactions={transactions} role="distributor" />
            </div>
          )}

          {activeTab === 'profile' && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Mon profil</h3>
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                {/* Photo de profil - Version inline */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Photo de profil</h4>
                  <div className="flex flex-col items-center">
                    <div className="relative mb-4">
                      {user?.profilePhoto ? (
                        <img
                          src={`http://localhost:5000/uploads/profiles/${user.profilePhoto}`}
                          alt="Profile"
                          className="w-32 h-32 rounded-full object-cover border-4 border-orange-200"
                        />
                      ) : (
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white text-4xl font-bold border-4 border-orange-200">
                          {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => setShowPhotoUpload(true)}
                      className="bg-orange-600 text-white py-2 px-4 rounded-lg hover:bg-orange-700 transition"
                    >
                      Changer la photo
                    </button>
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Informations personnelles</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Nom complet</p>
                      <p className="font-medium text-gray-900 dark:text-white">{user?.firstName} {user?.lastName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Rôle</p>
                      <span className="inline-block bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 px-3 py-1 rounded-full text-sm font-semibold capitalize">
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
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Solde</p>
                      <p className="font-bold text-gray-900 dark:text-white">{balance?.toLocaleString()} FCFA</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Bonus</p>
                      <p className="font-bold text-green-600 dark:text-green-400">{bonusBalance?.toLocaleString()} FCFA</p>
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

export default DistributorDashboard
