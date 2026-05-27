import { useState } from 'react'
import { usersAPI } from '../services/api'
import { toast } from 'react-toastify'
import { FaTimes, FaUser, FaPhone, FaEnvelope, FaIdCard, FaMapMarkerAlt, FaCalendar } from 'react-icons/fa'
import AccountCreatedModal from './AccountCreatedModal'

const CreateUserModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    email: '',
    dateOfBirth: '',
    address: '',
    identityCardNumber: '',
    role: 'client',
  })
  const [loading, setLoading] = useState(false)
  const [createdUser, setCreatedUser] = useState(null)
  const [credentials, setCredentials] = useState(null)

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
      const response = await usersAPI.create(formData)
      console.log('Response from backend:', response.data) // Debug
      
      toast.success('Utilisateur créé avec succès !')
      
      // Stocker les informations pour le modal
      setCreatedUser(response.data.user)
      setCredentials(response.data.credentials)
      
      // NE PAS appeler onSuccess ici - on l'appellera quand le modal se ferme
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de la création'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleCloseAccountModal = () => {
    setCreatedUser(null)
    setCredentials(null)
    // Appeler onSuccess maintenant pour rafraîchir la liste
    if (onSuccess) onSuccess()
    onClose()
  }

  // Si un compte a été créé, afficher le modal de confirmation
  if (createdUser && credentials) {
    console.log('Affichage du modal AccountCreatedModal', { createdUser, credentials }) // Debug
    return (
      <AccountCreatedModal
        user={createdUser}
        credentials={credentials}
        onClose={handleCloseAccountModal}
      />
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full my-8 animate-fadeIn">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Créer un utilisateur</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <FaTimes size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* First Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <FaUser className="inline mr-2 text-gray-400" />
                Prénom
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>

            {/* Last Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <FaUser className="inline mr-2 text-gray-400" />
                Nom
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <FaPhone className="inline mr-2 text-gray-400" />
                Téléphone
              </label>
              <input
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <FaEnvelope className="inline mr-2 text-gray-400" />
                Email (optionnel)
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <FaCalendar className="inline mr-2 text-gray-400" />
                Date de naissance
              </label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>

            {/* Identity Card */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <FaIdCard className="inline mr-2 text-gray-400" />
                Numéro CNI
              </label>
              <input
                type="text"
                name="identityCardNumber"
                value={formData.identityCardNumber}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Rôle
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="input-field"
                required
              >
                <option value="client">Client</option>
                <option value="distributor">Distributeur</option>
                <option value="agent">Agent</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                ℹ️ Le mot de passe par défaut sera le numéro de téléphone
              </p>
            </div>

            {/* Address */}
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <FaMapMarkerAlt className="inline mr-2 text-gray-400" />
                Adresse
              </label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="input-field"
                rows="3"
                required
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Création...' : 'Créer l\'utilisateur'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn-secondary"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateUserModal
