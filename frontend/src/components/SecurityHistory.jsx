import { useState, useEffect } from 'react'
import { FaShieldAlt, FaLock, FaUnlock, FaKey, FaUser, FaExclamationTriangle, FaCheckCircle, FaTimesCircle, FaDesktop, FaMobileAlt, FaTabletAlt } from 'react-icons/fa'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import api from '../services/api'
import { toast } from 'react-toastify'
import Loader from './Loader'

const SecurityHistory = ({ userId = null }) => {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [suspiciousActivity, setSuspiciousActivity] = useState(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchLogs()
    if (!userId) {
      checkSuspiciousActivity()
    }
  }, [page, userId])

  const fetchLogs = async () => {
    try {
      setLoading(true)
      const endpoint = userId 
        ? `/security/user/${userId}?page=${page}&limit=20`
        : `/security/my-logs?page=${page}&limit=20`
      
      const response = await api.get(endpoint)
      setLogs(response.data.data.logs)
      setTotalPages(response.data.data.pagination.pages)
    } catch (error) {
      console.error('Erreur lors du chargement des logs:', error)
      toast.error('Erreur lors du chargement de l\'historique')
    } finally {
      setLoading(false)
    }
  }

  const checkSuspiciousActivity = async () => {
    try {
      const response = await api.get('/security/check-suspicious')
      setSuspiciousActivity(response.data.data)
    } catch (error) {
      console.error('Erreur lors de la vérification:', error)
    }
  }

  const getActionIcon = (action) => {
    switch (action) {
      case 'login':
        return <FaUnlock className="text-green-600" />
      case 'logout':
        return <FaLock className="text-gray-600" />
      case 'password_change':
        return <FaKey className="text-blue-600" />
      case 'profile_update':
        return <FaUser className="text-purple-600" />
      case 'failed_login':
        return <FaTimesCircle className="text-red-600" />
      case 'account_blocked':
        return <FaLock className="text-red-600" />
      case 'account_unblocked':
        return <FaUnlock className="text-green-600" />
      default:
        return <FaShieldAlt className="text-gray-600" />
    }
  }

  const getActionLabel = (action) => {
    const labels = {
      'login': 'Connexion réussie',
      'logout': 'Déconnexion',
      'password_change': 'Changement de mot de passe',
      'profile_update': 'Mise à jour du profil',
      'failed_login': 'Tentative de connexion échouée',
      'account_blocked': 'Compte bloqué',
      'account_unblocked': 'Compte débloqué'
    }
    return labels[action] || action
  }

  const getDeviceIcon = (device) => {
    switch (device) {
      case 'mobile':
        return <FaMobileAlt className="text-gray-500" />
      case 'tablet':
        return <FaTabletAlt className="text-gray-500" />
      case 'desktop':
      default:
        return <FaDesktop className="text-gray-500" />
    }
  }

  const getBrowserInfo = (log) => {
    if (log.browser?.name) {
      return `${log.browser.name} ${log.browser.version || ''}`
    }
    return 'Navigateur inconnu'
  }

  const getOSInfo = (log) => {
    if (log.os?.name) {
      return `${log.os.name} ${log.os.version || ''}`
    }
    return 'Système inconnu'
  }

  if (loading && logs.length === 0) {
    return <Loader />
  }

  return (
    <div className="space-y-4">
      {/* Alerte d'activité suspecte */}
      {suspiciousActivity?.suspicious && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <FaExclamationTriangle className="text-red-600 dark:text-red-400 text-xl mt-1" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-900 dark:text-red-100 mb-1">
                ⚠️ Activité Suspecte Détectée
              </h3>
              <p className="text-sm text-red-800 dark:text-red-200">
                {suspiciousActivity.reason}
              </p>
              <div className="mt-2 text-xs text-red-700 dark:text-red-300">
                <p>• {suspiciousActivity.uniqueIPs} adresses IP différentes</p>
                {suspiciousActivity.uniqueCountries > 0 && (
                  <p>• {suspiciousActivity.uniqueCountries} pays différents</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* En-tête */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 flex items-center space-x-2">
          <FaShieldAlt className="text-blue-600" />
          <span>Historique de Sécurité</span>
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {logs.length} événement{logs.length > 1 ? 's' : ''}
        </p>
      </div>

      {/* Liste des logs */}
      {logs.length === 0 ? (
        <div className="text-center py-12">
          <FaShieldAlt className="text-gray-400 text-4xl mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Aucun événement de sécurité</p>
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => (
            <div
              key={log._id}
              className={`bg-white dark:bg-gray-800 border rounded-lg p-4 hover:shadow-md transition ${
                log.success === false
                  ? 'border-red-200 dark:border-red-800'
                  : 'border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="flex items-start justify-between">
                {/* Icône et détails */}
                <div className="flex items-start space-x-3 flex-1">
                  {/* Icône d'action */}
                  <div className="w-10 h-10 bg-gray-50 dark:bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                    {getActionIcon(log.action)}
                  </div>

                  {/* Détails */}
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                        {getActionLabel(log.action)}
                      </h3>
                      {log.success === false && (
                        <span className="badge badge-danger text-xs">Échoué</span>
                      )}
                      {log.success && log.action === 'login' && (
                        <span className="badge badge-success text-xs">Réussi</span>
                      )}
                    </div>

                    {/* Raison d'échec */}
                    {log.failureReason && (
                      <p className="text-sm text-red-600 dark:text-red-400 mb-2">
                        {log.failureReason}
                      </p>
                    )}

                    {/* Informations système */}
                    <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center space-x-2">
                        {getDeviceIcon(log.device)}
                        <span>{getBrowserInfo(log)} • {getOSInfo(log)}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-500">📍</span>
                        <span className="font-mono text-xs">{log.ipAddress}</span>
                        {log.location?.country && (
                          <span>• {log.location.city || log.location.country}</span>
                        )}
                      </div>
                    </div>

                    {/* Date */}
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                      {format(new Date(log.createdAt), 'dd MMMM yyyy à HH:mm:ss', { locale: fr })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2 mt-6">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 dark:hover:bg-gray-600 transition"
          >
            Précédent
          </button>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Page {page} sur {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 dark:hover:bg-gray-600 transition"
          >
            Suivant
          </button>
        </div>
      )}
    </div>
  )
}

export default SecurityHistory
