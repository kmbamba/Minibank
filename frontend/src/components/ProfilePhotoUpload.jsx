import { useState, useRef } from 'react'
import { FaCamera, FaTrash, FaTimes } from 'react-icons/fa'
import { toast } from 'react-toastify'
import axios from 'axios'

const ProfilePhotoUpload = ({ currentPhoto, onPhotoUpdate, onClose }) => {
  const [preview, setPreview] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

  const handleClose = (e) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    if (onClose && typeof onClose === 'function') {
      onClose()
    }
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose(e)
    }
  }

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Veuillez sélectionner une image')
      return
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('La taille de l\'image ne doit pas dépasser 5MB')
      return
    }

    setSelectedFile(file)
    
    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreview(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    e.stopPropagation()

    if (!selectedFile) {
      toast.error('Veuillez sélectionner une photo')
      return
    }

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('photo', selectedFile)

      const token = localStorage.getItem('token')
      const response = await axios.post(`${API_URL}/users/upload-photo`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      })

      toast.success('Photo mise à jour avec succès !')
      if (onPhotoUpdate && typeof onPhotoUpdate === 'function') {
        onPhotoUpdate(response.data.filename)
      }
      handleClose()
    } catch (error) {
      console.error('Upload error:', error)
      const message = error.response?.data?.message || 'Erreur lors de l\'upload'
      toast.error(message)
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (e) => {
    e.preventDefault()
    e.stopPropagation()

    if (!window.confirm('Voulez-vous vraiment supprimer votre photo de profil ?')) {
      return
    }

    setUploading(true)

    try {
      const token = localStorage.getItem('token')
      await axios.delete(`${API_URL}/users/photo`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      toast.success('Photo supprimée avec succès !')
      if (onPhotoUpdate && typeof onPhotoUpdate === 'function') {
        onPhotoUpdate(null)
      }
      handleClose()
    } catch (error) {
      console.error('Delete error:', error)
      const message = error.response?.data?.message || 'Erreur lors de la suppression'
      toast.error(message)
    } finally {
      setUploading(false)
    }
  }

  const photoUrl = currentPhoto 
    ? `${API_URL}/users/photo/${currentPhoto}` 
    : null

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto"
      onClick={handleOverlayClick}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-fadeIn my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-gray-900">Photo de profil</h3>
          <button
            type="button"
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <FaTimes size={24} />
          </button>
        </div>

        {/* Photo Preview */}
        <div className="mb-6">
          <div className="w-48 h-48 mx-auto rounded-full overflow-hidden bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
            {preview || photoUrl ? (
              <img
                src={preview || photoUrl}
                alt="Profile"
                className="w-full h-full object-cover"
                onError={(e) => {
                  console.error('Image load error:', e)
                  e.target.style.display = 'none'
                }}
              />
            ) : (
              <FaCamera className="text-6xl text-gray-400" />
            )}
          </div>
        </div>

        {/* File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* Actions */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              fileInputRef.current?.click()
            }}
            disabled={uploading}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50 flex items-center justify-center"
          >
            <FaCamera className="mr-2" />
            {selectedFile ? 'Changer la photo' : 'Sélectionner une photo'}
          </button>

          {selectedFile && (
            <button
              type="button"
              onClick={handleUpload}
              disabled={uploading}
              className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50"
            >
              {uploading ? 'Upload en cours...' : 'Uploader la photo'}
            </button>
          )}

          {currentPhoto && !selectedFile && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={uploading}
              className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50 flex items-center justify-center"
            >
              <FaTrash className="mr-2" />
              Supprimer la photo
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            disabled={uploading}
            className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-200 transition disabled:opacity-50"
          >
            Annuler
          </button>
        </div>

        {/* Info */}
        <p className="text-xs text-gray-500 text-center mt-4">
          Formats acceptés : JPG, PNG, GIF (max 5MB)
        </p>
      </div>
    </div>
  )
}

export default ProfilePhotoUpload
