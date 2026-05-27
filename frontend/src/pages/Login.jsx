import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { FaEye, FaEyeSlash, FaArrowLeft } from 'react-icons/fa'
import Loader from '../components/Loader'
import ThemeToggle from '../components/ThemeToggle'

const Login = () => {
  const [formData, setFormData] = useState({
    phoneNumber: '',
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({
    phoneNumber: '',
    password: ''
  })
  const { login, isAuthenticated, user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (isAuthenticated && user) {
      // Redirect based on role
      switch (user.role) {
        case 'agent':
          navigate('/agent/dashboard')
          break
        case 'distributor':
          navigate('/distributor/dashboard')
          break
        case 'client':
          navigate('/client/dashboard')
          break
        default:
          navigate('/')
      }
    }
  }, [isAuthenticated, user, navigate])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({ phoneNumber: '', password: '' })
    setLoading(true)

    const result = await login(formData)

    if (!result.success) {
      // Analyser le message d'erreur pour déterminer quel champ est incorrect
      const message = result.message.toLowerCase()
      
      if (message.includes('phone') || message.includes('téléphone') || message.includes('email') || message.includes('numéro')) {
        setErrors({ 
          phoneNumber: 'Téléphone ou email incorrect',
          password: '' 
        })
      } else if (message.includes('password') || message.includes('mot de passe') || message.includes('credentials') || message.includes('identifiants')) {
        setErrors({ 
          phoneNumber: '',
          password: 'Mot de passe incorrect'
        })
      } else if (message.includes('blocked') || message.includes('bloqué')) {
        setErrors({ 
          phoneNumber: '',
          password: result.message
        })
      } else {
        setErrors({ 
          phoneNumber: '',
          password: result.message
        })
      }
    }

    setLoading(false)
  }

  if (loading) {
    return <Loader />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center px-4 py-12 transition-colors duration-200">
      <div className="max-w-md w-full">
        {/* Back to home & Theme Toggle */}
        <div className="flex justify-between items-center mb-8">
          <Link to="/" className="inline-flex items-center text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition">
            <FaArrowLeft className="mr-2" />
            Retour à l'accueil
          </Link>
          <ThemeToggle />
        </div>

        {/* Login Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 md:p-10 animate-fadeIn transition-colors duration-200">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl shadow-lg mb-4">
              <span className="text-white font-bold text-2xl">MB</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Connexion</h1>
            <p className="text-gray-600 dark:text-gray-400">Accédez à votre compte MiniBank</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Phone or Email */}
            <div>
              <label htmlFor="phoneNumber" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Téléphone ou Email
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="phoneNumber"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className={`input-field w-full pl-4 pr-4 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 ${errors.phoneNumber ? 'input-error' : ''}`}
                  placeholder="1234567890 ou email@example.com"
                  required
                />
              </div>
              {errors.phoneNumber && (
                <p className="error-message mt-1">{errors.phoneNumber}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Mot de passe
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`input-field w-full pl-4 pr-12 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 ${errors.password ? 'input-error' : ''}`}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.password && (
                <p className="error-message mt-1">{errors.password}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-600 dark:text-gray-400 mt-8">
          &copy; 2026 MiniBank. Tous droits réservés.
        </p>
      </div>
    </div>
  )
}

export default Login
