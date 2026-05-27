import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { accountsAPI, transactionsAPI } from '../services/api'
import { toast } from 'react-toastify'
import Layout from '../components/Layout'
import AccountQRCode from '../components/AccountQRCode'
import TransferForm from '../components/TransferForm'
import TransactionsList from '../components/TransactionsList'
import ProfilePhotoUpload from '../components/ProfilePhotoUpload'
import ChangePasswordModal from '../components/ChangePasswordModal'
import AnalyticsDashboard from '../components/AnalyticsDashboard'
import ExportButton from '../components/ExportButton'
import { exportTransactionsToPDF, exportTransactionsToExcel } from '../utils/exportUtils'
import { FaEye, FaEyeSlash, FaWallet, FaExchangeAlt, FaQrcode, FaHistory, FaUserCircle, FaChartLine, FaLock } from 'react-icons/fa'

const ClientDashboard = () => {
  const { user, updateUser } = useAuth()
  const [balance, setBalance] = useState(null)
  const [showBalance, setShowBalance] = useState(true)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [showQRCode, setShowQRCode] = useState(false)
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
      setTransactions(transactionsRes.data.transactions || [])
    } catch (error) {
      toast.error('Erreur lors du chargement des données')
    } finally {
      setLoading(false)
    }
  }

  const handleTransferSuccess = () => {
    loadData()
    setActiveTab('overview')
  }

  const handlePhotoUpdate = (filename) => {
    // Update user context with new photo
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
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Bonjour, {user?.firstName} ! 👋
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">Bienvenue sur votre espace client</p>
        </div>

        {/* Balance Card */}
        <div className="bg-gradient-to-br from-blue-600 to-purple-600 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-8 text-white shadow-2xl mb-8 transition-colors duration-200">
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-blue-100 dark:text-gray-300 text-sm mb-2">Solde disponible</p>
              <div className="flex items-center space-x-4">
                <h2 className="text-4xl font-bold">
                  {showBalance ? `${balance?.toLocaleString()} FCFA` : '••••••'}
                </h2>
                <button
                  onClick={() => setShowBalance(!showBalance)}
                  className="text-white hover:text-blue-100 dark:hover:text-gray-300 transition"
                >
                  {showBalance ? <FaEyeSlash size={24} /> : <FaEye size={24} />}
                </button>
              </div>
            </div>
            <button
              onClick={() => setShowQRCode(true)}
              className="bg-white/20 hover:bg-white/30 backdrop-blur-sm p-3 rounded-xl transition"
            >
              <FaQrcode size={24} />
            </button>
          </div>
          <div className="flex items-center justify-between pt-6 border-t border-white/20">
            <div>
              <p className="text-blue-100 text-sm">Numéro de compte</p>
              <p className="font-mono font-semibold text-lg">{user?.accountNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-blue-100 text-sm">Statut</p>
              <span className="inline-block bg-green-400 text-green-900 px-3 py-1 rounded-full text-xs font-semibold">
                Actif
              </span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <button
            onClick={() => setActiveTab('transfer')}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md hover:shadow-lg transition text-center"
          >
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <FaExchangeAlt className="text-blue-600 dark:text-blue-400 text-xl" />
            </div>
            <p className="font-semibold text-gray-900 dark:text-white">Transférer</p>
          </button>
          <button
            onClick={() => setShowQRCode(true)}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md hover:shadow-lg transition text-center"
          >
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <FaQrcode className="text-purple-600 dark:text-purple-400 text-xl" />
            </div>
            <p className="font-semibold text-gray-900 dark:text-white">Mon QR Code</p>
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md hover:shadow-lg transition text-center"
          >
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <FaHistory className="text-green-600 dark:text-green-400 text-xl" />
            </div>
            <p className="font-semibold text-gray-900 dark:text-white">Historique</p>
          </button>
          <button
            onClick={() => setActiveTab('statistics')}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md hover:shadow-lg transition text-center"
          >
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <FaChartLine className="text-purple-600 dark:text-purple-400 text-xl" />
            </div>
            <p className="font-semibold text-gray-900 dark:text-white">Statistiques</p>
          </button>
        </div>

        {/* Tabs Content */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 transition-colors duration-200">
          {activeTab === 'overview' && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Transactions récentes</h3>
              <TransactionsList transactions={transactions.slice(0, 5)} onUpdate={loadData} />
            </div>
          )}

          {activeTab === 'transfer' && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Effectuer un transfert</h3>
              <TransferForm onSuccess={handleTransferSuccess} />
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
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">📊 Mes Statistiques</h3>
              <AnalyticsDashboard transactions={transactions} role="client" />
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
                          className="w-32 h-32 rounded-full object-cover border-4 border-blue-200 dark:border-blue-800"
                        />
                      ) : (
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold border-4 border-blue-200 dark:border-blue-800">
                          {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => setShowPhotoUpload(true)}
                      className="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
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
                      <p className="text-sm text-gray-600 dark:text-gray-400">Téléphone</p>
                      <p className="font-medium text-gray-900 dark:text-white">{user?.phoneNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Email</p>
                      <p className="font-medium text-gray-900 dark:text-white">{user?.email || 'Non renseigné'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Adresse</p>
                      <p className="font-medium text-gray-900 dark:text-white">{user?.address}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Numéro de compte</p>
                      <p className="font-mono font-medium text-gray-900 dark:text-white">{user?.accountNumber}</p>
                    </div>
                  </div>
                  
                  {/* Boutons d'action */}
                  <div className="mt-6 space-y-3">
                    <button
                      onClick={() => setShowQRCode(true)}
                      className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition flex items-center justify-center"
                    >
                      <FaQrcode className="mr-2" />
                      Voir mon QR Code
                    </button>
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

      {/* QR Code Modal */}
      {showQRCode && (
        <AccountQRCode
          accountNumber={user?.accountNumber}
          userName={`${user?.firstName} ${user?.lastName}`}
          onClose={() => setShowQRCode(false)}
        />
      )}

      {/* Change Password Modal */}
      {showChangePassword && (
        <ChangePasswordModal
          onClose={() => setShowChangePassword(false)}
          onSuccess={() => {
            toast.success('Mot de passe changé ! Reconnectez-vous.')
            // Optionnel : déconnecter l'utilisateur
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

export default ClientDashboard
