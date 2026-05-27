import { FaExclamationTriangle, FaCheckCircle, FaInfoCircle } from 'react-icons/fa'

const ConfirmDialog = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = "Confirmer", 
  cancelText = "Annuler",
  type = "warning", // warning, danger, info, success
  loading = false 
}) => {
  if (!isOpen) return null

  const getIcon = () => {
    switch (type) {
      case 'danger':
        return <FaExclamationTriangle className="text-red-600 text-3xl" />
      case 'warning':
        return <FaExclamationTriangle className="text-yellow-600 text-3xl" />
      case 'success':
        return <FaCheckCircle className="text-green-600 text-3xl" />
      case 'info':
        return <FaInfoCircle className="text-blue-600 text-3xl" />
      default:
        return <FaExclamationTriangle className="text-yellow-600 text-3xl" />
    }
  }

  const getColors = () => {
    switch (type) {
      case 'danger':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          button: 'bg-gradient-to-r from-red-600 to-red-700 hover:shadow-lg'
        }
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          button: 'bg-gradient-to-r from-yellow-600 to-yellow-700 hover:shadow-lg'
        }
      case 'success':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          button: 'bg-gradient-to-r from-green-600 to-green-700 hover:shadow-lg'
        }
      case 'info':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          button: 'bg-gradient-to-r from-blue-600 to-blue-700 hover:shadow-lg'
        }
      default:
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          button: 'bg-gradient-to-r from-yellow-600 to-yellow-700 hover:shadow-lg'
        }
    }
  }

  const colors = getColors()

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fadeIn overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-scaleIn my-8">
        {/* Icon */}
        <div className={`w-16 h-16 ${colors.bg} ${colors.border} border-2 rounded-full flex items-center justify-center mx-auto mb-4`}>
          {getIcon()}
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-gray-900 text-center mb-3">
          {title}
        </h3>

        {/* Message */}
        <p className="text-gray-600 text-center mb-6">
          {message}
        </p>

        {/* Buttons */}
        <div className="flex space-x-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-200 transition disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 ${colors.button} text-white py-3 px-6 rounded-lg font-semibold transition disabled:opacity-50`}
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="spinner border-white"></div>
              </div>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
