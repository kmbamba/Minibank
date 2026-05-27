import { useState } from 'react'
import { transactionsAPI } from '../services/api'
import { toast } from 'react-toastify'
import { FaArrowDown, FaArrowUp } from 'react-icons/fa'

const TransactionForm = ({ type, onSuccess }) => {
  const [formData, setFormData] = useState({
    accountNumber: '',
    amount: '',
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const data = {
        accountNumber: formData.accountNumber,
        amount: parseInt(formData.amount), // Utiliser parseInt au lieu de parseFloat
      }

      if (type === 'deposit') {
        await transactionsAPI.deposit(data)
        toast.success('Dépôt effectué avec succès !')
      } else {
        await transactionsAPI.withdrawal(data)
        toast.success('Retrait effectué avec succès !')
      }

      setFormData({ accountNumber: '', amount: '' })
      if (onSuccess) onSuccess()
    } catch (error) {
      const message = error.response?.data?.message || `Erreur lors du ${type === 'deposit' ? 'dépôt' : 'retrait'}`
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const bonus = formData.amount ? (parseFloat(formData.amount) * 0.01).toFixed(2) : 0

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl">
      <div className="space-y-6">
        {/* Account Number */}
        <div>
          <label htmlFor="accountNumber" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Numéro de compte client
          </label>
          <input
            type="text"
            id="accountNumber"
            name="accountNumber"
            value={formData.accountNumber}
            onChange={handleChange}
            className="input-field"
            placeholder="MB12345678"
            required
          />
        </div>

        {/* Amount */}
        <div>
          <label htmlFor="amount" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Montant (FCFA)
          </label>
          <input
            type="number"
            id="amount"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            className="input-field"
            placeholder="10000"
            min="1"
            required
          />
        </div>

        {/* Bonus Info */}
        {formData.amount && (
          <div className={`${type === 'deposit' ? 'bg-green-50 dark:bg-green-900/20' : 'bg-orange-50 dark:bg-orange-900/20'} rounded-xl p-4`}>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Votre commission (1%)</span>
              <span className="font-bold text-lg text-green-600 dark:text-green-400">
                +{parseFloat(bonus).toLocaleString()} FCFA
              </span>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 px-6 rounded-lg font-semibold text-white shadow-lg hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center ${
            type === 'deposit'
              ? 'bg-gradient-to-r from-green-600 to-green-700'
              : 'bg-gradient-to-r from-orange-600 to-orange-700'
          }`}
        >
          {loading ? (
            'Traitement...'
          ) : (
            <>
              {type === 'deposit' ? <FaArrowDown className="mr-2" /> : <FaArrowUp className="mr-2" />}
              {type === 'deposit' ? 'Effectuer le dépôt' : 'Effectuer le retrait'}
            </>
          )}
        </button>
      </div>
    </form>
  )
}

export default TransactionForm
