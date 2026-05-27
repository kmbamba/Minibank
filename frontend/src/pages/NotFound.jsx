import { Link } from 'react-router-dom'
import { FaHome } from 'react-icons/fa'

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            404
          </h1>
          <p className="text-2xl font-semibold text-gray-800 mt-4">Page non trouvée</p>
          <p className="text-gray-600 mt-2">La page que vous recherchez n'existe pas.</p>
        </div>
        <Link to="/" className="inline-flex items-center btn-primary">
          <FaHome className="mr-2" />
          Retour à l'accueil
        </Link>
      </div>
    </div>
  )
}

export default NotFound
