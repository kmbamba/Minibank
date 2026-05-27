import { useState } from 'react'
import { transactionsAPI } from '../services/api'
import { toast } from 'react-toastify'
import { FaExchangeAlt, FaPaperPlane } from 'react-icons/fa'

const TransferForm = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    receiverAccountNumber: '',
    amount: '',
    description: '',
    senderPaysFees: true // Par défaut, l'expéditeur paie les frais
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await transactionsAPI.transfer({
        receiverAccountNumber: formData.receiverAccountNumber,
        amount: parseInt(formData.amount),
        description: formData.description,
        senderPaysFees: formData.senderPaysFees
      })

      toast.success('Transfert effectué avec succès !')
      setFormData({
        receiverAccountNumber: '',
        amount: '',
        description: '',
        senderPaysFees: true
      })
      
      if (onSuccess) onSuccess()
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors du transfert'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const amount = formData.amount ? parseInt(formData.amount) : 0
  const fee = amount ? Math.floor(amount * 0.02) : 0
  
  // Calcul selon qui paie les frais
  const senderPays = formData.senderPaysFees ? amount + fee : amount
  const receiverGets = formData.senderPaysFees ? amount : amount - fee

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl">
      <div className="space-y-6">
        {/* Receiver Account */}
        <div>
          <label htmlFor="receiverAccountNumber" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Numéro de compte destinataire
          </label>
          <input
            type="text"
            id="receiverAccountNumber"
            name="receiverAccountNumber"
            value={formData.receiverAccountNumber}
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

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Description (optionnel)
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="input-field"
            placeholder="Motif du transfert..."
            rows="3"
          />
        </div>

        {/* Qui paie les frais ? */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-5 border border-blue-200 dark:border-blue-800 transition-colors duration-200">
          <label className="flex items-start space-x-3 cursor-pointer">
            <input
              type="checkbox"
              name="senderPaysFees"
              checked={formData.senderPaysFees}
              onChange={handleChange}
              className="mt-1 w-5 h-5 text-blue-600 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500"
            />
            <div className="flex-1">
              <div className="font-semibold text-gray-900 dark:text-white mb-1">
                Je paie les frais de transfert
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300">
                {formData.senderPaysFees ? (
                  <>
                    ✅ Vous payez <span className="font-semibold">{fee.toLocaleString()} FCFA</span> de frais. 
                    Le destinataire reçoit le montant complet.
                  </>
                ) : (
                  <>
                    ❌ Les frais seront déduits du montant envoyé. 
                    Le destinataire reçoit <span className="font-semibold">{receiverGets.toLocaleString()} FCFA</span>.
                  </>
                )}
              </div>
            </div>
          </label>
        </div>

        {/* Fee Summary */}
        {formData.amount && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 space-y-3 border-2 border-blue-200 dark:border-blue-800 shadow-sm transition-colors duration-200">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Montant à transférer</span>
              <span className="font-semibold text-gray-900 dark:text-white">{amount.toLocaleString()} FCFA</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Frais (2%)</span>
              <span className="font-semibold text-orange-600 dark:text-orange-400">{fee.toLocaleString()} FCFA</span>
            </div>
            <div className="border-t border-gray-200 dark:border-gray-700 pt-3 space-y-2">
              <div className="flex justify-between text-base">
                <span className="font-semibold text-gray-900 dark:text-white">Vous payez</span>
                <span className="font-bold text-red-600 dark:text-red-400">{senderPays.toLocaleString()} FCFA</span>
              </div>
              <div className="flex justify-between text-base">
                <span className="font-semibold text-gray-900 dark:text-white">Destinataire reçoit</span>
                <span className="font-bold text-green-600 dark:text-green-400">{receiverGets.toLocaleString()} FCFA</span>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {loading ? (
            'Traitement...'
          ) : (
            <>
              <FaPaperPlane className="mr-2" />
              Effectuer le transfert
            </>
          )}
        </button>
      </div>
    </form>
  )
}

export default TransferForm
