import { useState } from 'react'
import { FaTimes, FaMoneyBillWave } from 'react-icons/fa'
import { accountsAPI } from '../services/api'
import { toast } from 'react-toastify'

const CreditDistributorModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    accountNumber: '',
    amount: ''
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await accountsAPI.creditDistributor({
        accountNumber: formData.accountNumber,
        amount: parseInt(formData.amount) // Utiliser parseInt au lieu de parseFloat
      })

      toast.success(response.data.message)
      if (onSuccess) onSuccess()
      onClose()
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors du crédit'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-fadeIn my-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
              <FaMoneyBillWave className="text-white text-xl" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900">Créditer Distributeur</h3>
              <p className="text-sm text-gray-500">Approvisionner un compte distributeur</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <FaTimes size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Account Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Numéro de compte distributeur
            </label>
            <input
              type="text"
              name="accountNumber"
              value={formData.accountNumber}
              onChange={handleChange}
              placeholder="MB12345678"
              required
              className="input-field"
            />
            <p className="text-xs text-gray-500 mt-1">
              Entrez le numéro de compte du distributeur à créditer
            </p>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Montant (FCFA)
            </label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="100000"
              min="1"
              step="1"
              required
              className="input-field"
            />
            <p className="text-xs text-gray-500 mt-1">
              Montant à créditer sur le compte
            </p>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Note :</strong> Cette opération ajoute de l'argent au compte du distributeur. 
              Le distributeur pourra ensuite effectuer des dépôts pour les clients.
            </p>
          </div>

          {/* Actions */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-200 transition disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-green-600 to-green-700 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50"
            >
              {loading ? 'Traitement...' : 'Créditer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreditDistributorModal
