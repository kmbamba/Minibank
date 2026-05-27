import { useState, useMemo } from 'react'
import { FaArrowUp, FaArrowDown, FaExchangeAlt, FaTimes, FaUser } from 'react-icons/fa'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useAuth } from '../context/AuthContext'
import CancelTransactionModal from './CancelTransactionModal'
import Pagination from './Pagination'
import AdvancedFilters from './AdvancedFilters'
import SortableHeader from './SortableHeader'

const TransactionsList = ({ transactions, onUpdate }) => {
  const { user } = useAuth()
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [selectedTransaction, setSelectedTransaction] = useState(null)
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  // Filters state
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    status: '',
    dateFrom: '',
    dateTo: '',
    amountMin: '',
    amountMax: ''
  })

  // Sort state
  const [sort, setSort] = useState({ field: 'createdAt', order: 'desc' })

  // Filtrer et trier les transactions
  const filteredAndSortedTransactions = useMemo(() => {
    let result = [...transactions]

    // Appliquer les filtres
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      result = result.filter(t => {
        const transactionId = t.transactionId?.toLowerCase() || ''
        const senderName = t.senderAccount ? `${t.senderAccount.firstName} ${t.senderAccount.lastName}`.toLowerCase() : ''
        const receiverName = t.receiverAccount ? `${t.receiverAccount.firstName} ${t.receiverAccount.lastName}`.toLowerCase() : ''
        const distributorName = t.distributorAccount ? `${t.distributorAccount.firstName} ${t.distributorAccount.lastName}`.toLowerCase() : ''
        const description = t.description?.toLowerCase() || ''
        
        return transactionId.includes(searchLower) ||
               senderName.includes(searchLower) ||
               receiverName.includes(searchLower) ||
               distributorName.includes(searchLower) ||
               description.includes(searchLower)
      })
    }

    if (filters.type) {
      result = result.filter(t => t.type === filters.type)
    }

    if (filters.status) {
      result = result.filter(t => t.status === filters.status)
    }

    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom)
      result = result.filter(t => new Date(t.createdAt) >= fromDate)
    }

    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo)
      toDate.setHours(23, 59, 59, 999)
      result = result.filter(t => new Date(t.createdAt) <= toDate)
    }

    if (filters.amountMin) {
      result = result.filter(t => t.amount >= parseFloat(filters.amountMin))
    }

    if (filters.amountMax) {
      result = result.filter(t => t.amount <= parseFloat(filters.amountMax))
    }

    // Appliquer le tri
    result.sort((a, b) => {
      let aValue, bValue

      switch (sort.field) {
        case 'createdAt':
          aValue = new Date(a.createdAt).getTime()
          bValue = new Date(b.createdAt).getTime()
          break
        case 'amount':
          aValue = a.amount
          bValue = b.amount
          break
        case 'type':
          aValue = a.type
          bValue = b.type
          break
        case 'status':
          aValue = a.status
          bValue = b.status
          break
        default:
          return 0
      }

      if (sort.order === 'asc') {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

    return result
  }, [transactions, filters, sort])

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters)
    setCurrentPage(1) // Réinitialiser à la première page
  }

  const handleSort = (field, order) => {
    setSort({ field, order })
  }

  const handleCancelClick = (transaction) => {
    setSelectedTransaction(transaction)
    setShowCancelModal(true)
  }

  const handleCancelSuccess = () => {
    setShowCancelModal(false)
    setSelectedTransaction(null)
    if (onUpdate) onUpdate()
  }

  // Vérifier si l'utilisateur peut annuler une transaction
  const canCancelTransaction = (transaction) => {
    if (transaction.status === 'cancelled') return false
    if (user.role === 'agent') return true
    if (user.role === 'distributor' && transaction.distributorAccount?._id === user._id) return true
    return false
  }

  // Obtenir le nom de l'autre partie (style Wave)
  const getOtherPartyInfo = (transaction) => {
    const { type, senderAccount, receiverAccount, distributorAccount } = transaction

    if (type === 'deposit') {
      // Pour un dépôt : afficher le distributeur
      if (distributorAccount) {
        return {
          name: `${distributorAccount.firstName} ${distributorAccount.lastName}`,
          label: 'Distributeur',
          icon: '🏪'
        }
      }
    } else if (type === 'withdrawal') {
      // Pour un retrait : afficher le distributeur
      if (distributorAccount) {
        return {
          name: `${distributorAccount.firstName} ${distributorAccount.lastName}`,
          label: 'Distributeur',
          icon: '🏪'
        }
      }
    } else if (type === 'transfer') {
      // Pour un transfert : afficher l'expéditeur ou le destinataire selon le contexte
      if (senderAccount?._id === user._id) {
        // Je suis l'expéditeur, afficher le destinataire
        return {
          name: receiverAccount ? `${receiverAccount.firstName} ${receiverAccount.lastName}` : 'Inconnu',
          label: 'Vers',
          icon: '👤'
        }
      } else {
        // Je suis le destinataire, afficher l'expéditeur
        return {
          name: senderAccount ? `${senderAccount.firstName} ${senderAccount.lastName}` : 'Inconnu',
          label: 'De',
          icon: '👤'
        }
      }
    }

    return null
  }

  if (!transactions || transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
          <FaExchangeAlt className="text-gray-400 text-2xl" />
        </div>
        <p className="text-gray-500 dark:text-gray-400">Aucune transaction</p>
      </div>
    )
  }

  // Pagination logic
  const totalPages = Math.ceil(filteredAndSortedTransactions.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentTransactions = filteredAndSortedTransactions.slice(startIndex, endIndex)

  const handlePageChange = (page) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'deposit':
        return <FaArrowDown className="text-green-600" />
      case 'withdrawal':
        return <FaArrowUp className="text-red-600" />
      case 'transfer':
        return <FaExchangeAlt className="text-blue-600" />
      default:
        return <FaExchangeAlt className="text-gray-600" />
    }
  }

  const getTransactionColor = (type) => {
    switch (type) {
      case 'deposit':
        return 'text-green-600'
      case 'withdrawal':
        return 'text-red-600'
      case 'transfer':
        return 'text-blue-600'
      default:
        return 'text-gray-600'
    }
  }

  const getTransactionLabel = (type) => {
    switch (type) {
      case 'deposit':
        return 'Dépôt'
      case 'withdrawal':
        return 'Retrait'
      case 'transfer':
        return 'Transfert'
      default:
        return type
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <span className="badge badge-success">Complété</span>
      case 'pending':
        return <span className="badge badge-warning">En attente</span>
      case 'cancelled':
        return <span className="badge badge-danger">Annulé</span>
      case 'failed':
        return <span className="badge badge-danger">Échoué</span>
      default:
        return <span className="badge badge-info">{status}</span>
    }
  }

  return (
    <>
    {/* Filtres Avancés */}
    <AdvancedFilters
      filterType="transactions"
      onFilterChange={handleFilterChange}
      onReset={() => setCurrentPage(1)}
    />

    {/* Résultats */}
    {filteredAndSortedTransactions.length === 0 ? (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
          <FaExchangeAlt className="text-gray-400 text-2xl" />
        </div>
        <p className="text-gray-500 dark:text-gray-400">Aucune transaction trouvée</p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
          Essayez de modifier vos filtres
        </p>
      </div>
    ) : (
      <>
    <div className="space-y-3">
      {currentTransactions.map((transaction) => {
        const otherParty = getOtherPartyInfo(transaction)
        
        return (
        <div
          key={transaction._id}
          className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-md transition"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 flex-1">
              {/* Icon */}
              <div className="w-12 h-12 bg-gray-50 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                {getTransactionIcon(transaction.type)}
              </div>

              {/* Details */}
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <p className="font-semibold text-gray-900 dark:text-gray-100">
                    {getTransactionLabel(transaction.type)}
                  </p>
                  {getStatusBadge(transaction.status)}
                </div>
                
                {/* Afficher l'autre partie (style Wave) */}
                {otherParty && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    <span className="text-gray-500 dark:text-gray-500">{otherParty.label}:</span> {otherParty.icon} {otherParty.name}
                  </p>
                )}
                
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {transaction.transactionId}
                </p>
                {transaction.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{transaction.description}</p>
                )}
                {transaction.cancelReason && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                    <strong>Raison d'annulation:</strong> {transaction.cancelReason}
                  </p>
                )}
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  {format(new Date(transaction.createdAt), 'dd MMM yyyy à HH:mm', { locale: fr })}
                </p>
              </div>
            </div>

            {/* Amount & Actions */}
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className={`text-lg font-bold ${getTransactionColor(transaction.type)}`}>
                  {transaction.type === 'withdrawal' || (transaction.type === 'transfer' && transaction.senderAccount?._id === user._id) ? '-' : '+'}
                  {transaction.amount?.toLocaleString()} FCFA
                </p>
                {transaction.fee > 0 && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">Frais: {transaction.fee} FCFA</p>
                )}
                {transaction.distributorBonus > 0 && user.role === 'distributor' && (
                  <p className="text-xs text-green-600 dark:text-green-400">Bonus: +{transaction.distributorBonus} FCFA</p>
                )}
              </div>

              {/* Cancel Button */}
              {canCancelTransaction(transaction) && (
                <button
                  onClick={() => handleCancelClick(transaction)}
                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                  title="Annuler la transaction"
                >
                  <FaTimes size={18} />
                </button>
              )}
            </div>
          </div>
        </div>
      )})}
    </div>

    {/* Pagination */}
    {filteredAndSortedTransactions.length > itemsPerPage && (
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        totalItems={filteredAndSortedTransactions.length}
        itemsPerPage={itemsPerPage}
      />
    )}
    </>
    )}

    {/* Cancel Transaction Modal */}
    {showCancelModal && selectedTransaction && (
      <CancelTransactionModal
        transaction={selectedTransaction}
        onClose={() => {
          setShowCancelModal(false)
          setSelectedTransaction(null)
        }}
        onSuccess={handleCancelSuccess}
      />
    )}
    </>
  )
}

export default TransactionsList
