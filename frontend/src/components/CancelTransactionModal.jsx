import { useState } from 'react'
import { FaTimes, FaExclamationTriangle } from 'react-icons/fa'
import { transactionsAPI } from '../services/api'
import { toast } from 'react-toastify'
import ConfirmDialog from './ConfirmDialog'

const CancelTransactionModal = ({ transaction, onClose, onSuccess }) => {
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!reason.trim()) {
      toast.error('Veuillez indiquer une raison')
      return
    }

    // Afficher la confirmation finale
    setShowConfirm(true)
  }

  const handleConfirmCancel = async () => {
    setLoading(true)

    try {
      await transactionsAPI.cancel(transaction._id, { reason })
      toast.success('Transaction annulée avec succès')
      if (onSuccess) onSuccess()
      onClose()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'annulation')
    } finally {
      setLoading(false)
      setShowConfirm(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4 animate-fadeIn overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-8 animate-scaleIn my-8">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <FaExclamationTriangle className="text-red-600 text-xl" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Annuler la transaction</h3>
              <p className="text-sm text-gray-500">Cette action est irréversible</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <FaTimes size={20} />
          </button>
        </div>

        {/* Détails de la transaction */}
        <div className="bg-gray-50 rounded-xl p-4 mb-6">
          <h4 className="font-semibold text-gray-700 mb-3">Détails de la transaction</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">ID Transaction</span>
              <span className="font-mono font-semibold text-gray-900">{transaction.transactionId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Type</span>
              <span className="font-semibold text-gray-900 capitalize">
                {transaction.type === 'deposit' ? 'Dépôt' : transaction.type === 'withdrawal' ? 'Retrait' : 'Transfert'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Montant</span>
              <span className="font-bold text-gray-900">{transaction.amount?.toLocaleString()} FCFA</span>
            </div>
            {transaction.fee > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600">Frais</span>
                <span className="font-semibold text-gray-900">{transaction.fee?.toLocaleString()} FCFA</span>
              </div>
            )}
            {transaction.distributorBonus > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600">Bonus distributeur</span>
                <span className="font-semibold text-green-600">{transaction.distributorBonus?.toLocaleString()} FCFA</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600">Date</span>
              <span className="font-semibold text-gray-900">
                {new Date(transaction.createdAt).toLocaleDateString('fr-FR')}
              </span>
            </div>
          </div>
        </div>

        {/* Avertissement */}
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-red-800">
            <strong>⚠️ Attention :</strong> L'annulation de cette transaction va :
          </p>
          <ul className="text-sm text-red-700 mt-2 ml-4 space-y-1">
            <li>• Reverser les montants aux comptes d'origine</li>
            {transaction.distributorBonus > 0 && (
              <li>• Débiter le bonus de {transaction.distributorBonus} FCFA du distributeur</li>
            )}
            <li>• Marquer la transaction comme annulée</li>
          </ul>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
              Raison de l'annulation *
            </label>
            <textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows="4"
              className="input-field"
              placeholder="Expliquez pourquoi vous annulez cette transaction..."
              required
            />
          </div>

          {/* Boutons */}
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-200 transition"
              disabled={loading}
            >
              Retour
            </button>
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition"
              disabled={loading}
            >
              Annuler la transaction
            </button>
          </div>
        </form>

        {/* Confirmation Dialog */}
        <ConfirmDialog
          isOpen={showConfirm}
          onClose={() => setShowConfirm(false)}
          onConfirm={handleConfirmCancel}
          title="Confirmer l'annulation"
          message="Êtes-vous absolument sûr de vouloir annuler cette transaction ? Cette action est irréversible et tous les montants seront reversés."
          confirmText="Oui, annuler"
          cancelText="Non, retour"
          type="danger"
          loading={loading}
        />
      </div>
    </div>
  )
}

export default CancelTransactionModal
