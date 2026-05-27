import { useState, useMemo } from 'react'
import { FaEdit, FaLock, FaUnlock, FaTrash, FaUser, FaPhone, FaIdCard } from 'react-icons/fa'
import { usersAPI } from '../services/api'
import { toast } from 'react-toastify'
import EditUserModal from './EditUserModal'
import ConfirmDialog from './ConfirmDialog'
import Pagination from './Pagination'
import AdvancedFilters from './AdvancedFilters'

const UsersList = ({ users, onUpdate }) => {
  const [loading, setLoading] = useState(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, type: '', userId: null, isBlocked: false })
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  // Filters state
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    status: '',
    dateFrom: '',
    dateTo: '',
    amountMin: ''
  })

  // Sort state
  const [sort, setSort] = useState({ field: 'createdAt', order: 'desc' })

  // Filtrer et trier les utilisateurs
  const filteredAndSortedUsers = useMemo(() => {
    let result = [...users]

    // Appliquer les filtres
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      result = result.filter(u => {
        const fullName = `${u.firstName} ${u.lastName}`.toLowerCase()
        const phone = u.phoneNumber?.toLowerCase() || ''
        const email = u.email?.toLowerCase() || ''
        const accountNumber = u.accountNumber?.toLowerCase() || ''
        
        return fullName.includes(searchLower) ||
               phone.includes(searchLower) ||
               email.includes(searchLower) ||
               accountNumber.includes(searchLower)
      })
    }

    if (filters.role) {
      result = result.filter(u => u.role === filters.role)
    }

    if (filters.status) {
      if (filters.status === 'active') {
        result = result.filter(u => !u.isBlocked)
      } else if (filters.status === 'blocked') {
        result = result.filter(u => u.isBlocked)
      }
    }

    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom)
      result = result.filter(u => new Date(u.createdAt) >= fromDate)
    }

    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo)
      toDate.setHours(23, 59, 59, 999)
      result = result.filter(u => new Date(u.createdAt) <= toDate)
    }

    if (filters.amountMin) {
      result = result.filter(u => (u.balance || 0) >= parseFloat(filters.amountMin))
    }

    // Appliquer le tri
    result.sort((a, b) => {
      let aValue, bValue

      switch (sort.field) {
        case 'createdAt':
          aValue = new Date(a.createdAt).getTime()
          bValue = new Date(b.createdAt).getTime()
          break
        case 'balance':
          aValue = a.balance || 0
          bValue = b.balance || 0
          break
        case 'name':
          aValue = `${a.firstName} ${a.lastName}`.toLowerCase()
          bValue = `${b.firstName} ${b.lastName}`.toLowerCase()
          break
        case 'role':
          aValue = a.role
          bValue = b.role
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
  }, [users, filters, sort])

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters)
    setCurrentPage(1) // Réinitialiser à la première page
  }

  const handleSort = (field, order) => {
    setSort({ field, order })
  }

  const handleEdit = (user) => {
    setSelectedUser(user)
    setShowEditModal(true)
  }

  const handleEditSuccess = () => {
    setShowEditModal(false)
    setSelectedUser(null)
    if (onUpdate) onUpdate()
  }

  const handleBlockClick = (userId, isBlocked) => {
    setConfirmDialog({
      isOpen: true,
      type: 'block',
      userId,
      isBlocked
    })
  }

  const handleDeleteClick = (userId) => {
    setConfirmDialog({
      isOpen: true,
      type: 'delete',
      userId
    })
  }

  const handleConfirmAction = async () => {
    const { type, userId, isBlocked } = confirmDialog
    
    if (type === 'block') {
      await handleBlock(userId, isBlocked)
    } else if (type === 'delete') {
      await handleDelete(userId)
    }
    
    setConfirmDialog({ isOpen: false, type: '', userId: null, isBlocked: false })
  }

  const handleBlock = async (userId, isBlocked) => {
    setLoading(userId)
    try {
      await usersAPI.block(userId, { isBlocked: !isBlocked })
      toast.success(`Compte ${isBlocked ? 'débloqué' : 'bloqué'} avec succès`)
      if (onUpdate) onUpdate()
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Erreur lors de la modification du compte'
      toast.error(errorMessage)
    } finally {
      setLoading(null)
    }
  }

  const handleDelete = async (userId) => {
    setLoading(userId)
    try {
      await usersAPI.delete(userId)
      toast.success('Utilisateur supprimé avec succès')
      if (onUpdate) onUpdate()
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Erreur lors de la suppression'
      toast.error(errorMessage)
    } finally {
      setLoading(null)
    }
  }

  const getRoleBadge = (role) => {
    const badges = {
      agent: 'bg-blue-100 text-blue-800',
      distributor: 'bg-purple-100 text-purple-800',
      client: 'bg-green-100 text-green-800',
    }
    return badges[role] || 'bg-gray-100 text-gray-800'
  }

  const getRoleLabel = (role) => {
    const labels = {
      agent: 'Agent',
      distributor: 'Distributeur',
      client: 'Client',
    }
    return labels[role] || role
  }

  if (!users || users.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
          <FaUser className="text-gray-400 text-2xl" />
        </div>
        <p className="text-gray-500 dark:text-gray-400">Aucun utilisateur trouvé</p>
      </div>
    )
  }

  // Pagination logic
  const totalPages = Math.ceil(filteredAndSortedUsers.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentUsers = filteredAndSortedUsers.slice(startIndex, endIndex)

  const handlePageChange = (page) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
    {/* Filtres Avancés */}
    <AdvancedFilters
      filterType="users"
      onFilterChange={handleFilterChange}
      onReset={() => setCurrentPage(1)}
    />

    {/* Résultats */}
    {filteredAndSortedUsers.length === 0 ? (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
          <FaUser className="text-gray-400 text-2xl" />
        </div>
        <p className="text-gray-500 dark:text-gray-400">Aucun utilisateur trouvé</p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
          Essayez de modifier vos filtres
        </p>
      </div>
    ) : (
      <>
    <div className="grid gap-4">
      {currentUsers.map((user) => (
        <div
          key={user._id}
          className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:shadow-lg transition"
        >
          <div className="flex items-start justify-between">
            {/* User Info */}
            <div className="flex items-start space-x-4 flex-1">
              {/* Avatar */}
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center flex-shrink-0">
                {user.profilePhoto ? (
                  <img 
                    src={usersAPI.getPhotoUrl(user.profilePhoto)} 
                    alt={`${user.firstName} ${user.lastName}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-white font-bold text-xl">
                    {user.firstName?.[0]}{user.lastName?.[0]}
                  </span>
                )}
              </div>

              {/* Details */}
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    {user.firstName} {user.lastName}
                  </h3>
                  <span className={`badge ${getRoleBadge(user.role)}`}>
                    {getRoleLabel(user.role)}
                  </span>
                  {user.isBlocked && (
                    <span className="badge badge-danger">Bloqué</span>
                  )}
                </div>

                <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center space-x-2">
                    <FaPhone className="text-gray-400" />
                    <span>{user.phoneNumber}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaIdCard className="text-gray-400" />
                    <span className="font-mono">{user.accountNumber}</span>
                  </div>
                  {user.email && (
                    <div className="flex items-center space-x-2">
                      <span>📧</span>
                      <span>{user.email}</span>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex items-center space-x-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Solde: </span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {user.balance?.toLocaleString()} FCFA
                    </span>
                  </div>
                  {user.role === 'distributor' && user.bonusBalance > 0 && (
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Bonus: </span>
                      <span className="font-semibold text-green-600 dark:text-green-400">
                        {user.bonusBalance?.toLocaleString()} FCFA
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2 ml-4">
              {/* Masquer les boutons si c'est un agent */}
              {user.role !== 'agent' && (
                <>
                  <button
                    onClick={() => handleEdit(user)}
                    disabled={loading === user._id}
                    className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition"
                    title="Modifier"
                  >
                    <FaEdit size={18} />
                  </button>
                  <button
                    onClick={() => handleBlockClick(user._id, user.isBlocked)}
                    disabled={loading === user._id}
                    className={`p-2 rounded-lg transition ${
                      user.isBlocked
                        ? 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
                        : 'text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20'
                    }`}
                    title={user.isBlocked ? 'Débloquer' : 'Bloquer'}
                  >
                    {user.isBlocked ? <FaUnlock size={18} /> : <FaLock size={18} />}
                  </button>
                  <button
                    onClick={() => handleDeleteClick(user._id)}
                    disabled={loading === user._id}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                    title="Supprimer"
                  >
                    <FaTrash size={18} />
                  </button>
                </>
              )}
              {/* Si c'est un agent, afficher un message */}
              {user.role === 'agent' && (
                <span className="text-sm text-gray-500 dark:text-gray-400 italic">
                  Compte protégé
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>

    {/* Pagination */}
    {filteredAndSortedUsers.length > itemsPerPage && (
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        totalItems={filteredAndSortedUsers.length}
        itemsPerPage={itemsPerPage}
      />
    )}
    </>
    )}

    {/* Confirm Dialog */}
    <ConfirmDialog
      isOpen={confirmDialog.isOpen}
      onClose={() => setConfirmDialog({ isOpen: false, type: '', userId: null, isBlocked: false })}
      onConfirm={handleConfirmAction}
      title={
        confirmDialog.type === 'block'
          ? confirmDialog.isBlocked ? 'Débloquer le compte' : 'Bloquer le compte'
          : 'Supprimer l\'utilisateur'
      }
      message={
        confirmDialog.type === 'block'
          ? `Voulez-vous vraiment ${confirmDialog.isBlocked ? 'débloquer' : 'bloquer'} ce compte ?`
          : 'Voulez-vous vraiment supprimer cet utilisateur ? Cette action est irréversible et supprimera toutes ses données.'
      }
      confirmText={confirmDialog.type === 'block' ? 'Confirmer' : 'Supprimer'}
      type={confirmDialog.type === 'delete' ? 'danger' : 'warning'}
      loading={loading !== null}
    />

    {/* Edit User Modal */}
    {showEditModal && selectedUser && (
      <EditUserModal
        user={selectedUser}
        onClose={() => {
          setShowEditModal(false)
          setSelectedUser(null)
        }}
        onSuccess={handleEditSuccess}
      />
    )}
  </>
  )
}

export default UsersList
