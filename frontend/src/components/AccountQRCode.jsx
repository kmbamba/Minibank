import { useRef } from 'react'
import { FaTimes, FaDownload } from 'react-icons/fa'
import { QRCodeCanvas } from 'qrcode.react'

const AccountQRCode = ({ accountNumber, userName, onClose }) => {
  const qrRef = useRef(null)

  const handleDownload = () => {
    const canvas = qrRef.current?.querySelector('canvas')
    if (canvas) {
      const url = canvas.toDataURL('image/png')
      const link = document.createElement('a')
      link.download = `qrcode-${accountNumber}.png`
      link.href = url
      link.click()
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full p-6 animate-fadeIn">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Mon QR Code
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition"
          >
            <FaTimes size={20} />
          </button>
        </div>

        {/* User Info */}
        <div className="mb-6 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            {userName}
          </p>
          <p className="text-lg font-mono font-bold text-gray-900 dark:text-white">
            {accountNumber}
          </p>
        </div>

        {/* QR Code */}
        <div className="flex justify-center mb-6">
          <div ref={qrRef} className="bg-white p-4 rounded-lg shadow-inner">
            <QRCodeCanvas
              value={accountNumber}
              size={256}
              level="H"
              includeMargin={true}
            />
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            💡 Partagez ce QR code pour recevoir des paiements. Les autres utilisateurs peuvent le scanner pour obtenir votre numéro de compte.
          </p>
        </div>

        {/* Download Button */}
        <button
          onClick={handleDownload}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition flex items-center justify-center"
        >
          <FaDownload className="mr-2" />
          Télécharger le QR Code
        </button>
      </div>
    </div>
  )
}

export default AccountQRCode
