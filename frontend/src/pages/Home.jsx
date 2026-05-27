import { Link } from 'react-router-dom'
import { FaShieldAlt, FaMobileAlt, FaBolt, FaUsers, FaChartLine, FaLock, FaArrowRight, FaCheckCircle } from 'react-icons/fa'
import ThemeToggle from '../components/ThemeToggle'

const Home = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-200">
      {/* Navigation */}
      <nav className="fixed w-full bg-white/90 dark:bg-gray-900/90 backdrop-blur-md shadow-sm z-50 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">MB</span>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                MiniBank
              </span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#services" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition">Services</a>
              <a href="#features" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition">Fonctionnalités</a>
              <a href="#security" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition">Sécurité</a>
              <ThemeToggle />
              <Link to="/login" className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-2.5 rounded-lg font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all">
                Se connecter
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 transition-colors duration-200">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-fadeIn">
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
                Votre banque
                <span className="block bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  digitale moderne
                </span>
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
                Gérez vos transactions en toute sécurité avec MiniBank. 
                Dépôts, retraits, transferts - tout en un seul endroit.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/login" className="btn-primary text-center">
                  Commencer maintenant
                  <FaArrowRight className="inline ml-2" />
                </Link>
                <a href="#services" className="btn-secondary text-center">
                  En savoir plus
                </a>
              </div>
              <div className="mt-12 grid grid-cols-3 gap-8">
                <div>
                  <div className="text-3xl font-bold text-blue-600">10K+</div>
                  <div className="text-gray-600 dark:text-gray-400 text-sm">Utilisateurs</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-blue-600">50K+</div>
                  <div className="text-gray-600 dark:text-gray-400 text-sm">Transactions</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-blue-600">99.9%</div>
                  <div className="text-gray-600 dark:text-gray-400 text-sm">Disponibilité</div>
                </div>
              </div>
            </div>
            <div className="animate-slideInRight">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-3xl blur-3xl opacity-20"></div>
                <img 
                  src="https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&h=600&fit=crop" 
                  alt="Banking" 
                  className="relative rounded-3xl shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900 transition-colors duration-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Nos Services</h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">Des solutions adaptées à tous vos besoins bancaires</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <FaUsers className="text-4xl" />,
                title: "Pour les Agents",
                description: "Créez et gérez les comptes clients et distributeurs. Contrôlez toutes les opérations.",
                color: "from-blue-500 to-blue-600"
              },
              {
                icon: <FaMobileAlt className="text-4xl" />,
                title: "Pour les Distributeurs",
                description: "Effectuez des dépôts et retraits. Gagnez 1% de commission sur chaque transaction.",
                color: "from-purple-500 to-purple-600"
              },
              {
                icon: <FaBolt className="text-4xl" />,
                title: "Pour les Clients",
                description: "Transférez de l'argent instantanément. Consultez votre solde et historique en temps réel.",
                color: "from-pink-500 to-pink-600"
              }
            ].map((service, index) => (
              <div key={index} className="card-hover bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-100 dark:border-gray-700 transition-colors duration-200">
                <div className={`w-16 h-16 bg-gradient-to-br ${service.color} rounded-xl flex items-center justify-center text-white mb-6 shadow-lg`}>
                  {service.icon}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{service.title}</h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-800 dark:to-gray-900 transition-colors duration-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Fonctionnalités Avancées</h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">Tout ce dont vous avez besoin pour gérer votre argent</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: <FaShieldAlt />, title: "Sécurité Maximale", description: "Cryptage de bout en bout et authentification sécurisée" },
              { icon: <FaBolt />, title: "Transactions Instantanées", description: "Transferts en temps réel 24h/24 et 7j/7" },
              { icon: <FaMobileAlt />, title: "QR Code Personnel", description: "Partagez votre numéro de compte facilement" },
              { icon: <FaChartLine />, title: "Suivi en Temps Réel", description: "Consultez votre solde et historique à tout moment" },
              { icon: <FaLock />, title: "Contrôle Total", description: "Bloquez ou débloquez des comptes instantanément" },
              { icon: <FaCheckCircle />, title: "Commissions Automatiques", description: "Les distributeurs gagnent 1% automatiquement" }
            ].map((feature, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md hover:shadow-xl transition-all border border-gray-100 dark:border-gray-700">
                <div className="text-blue-600 dark:text-blue-400 text-3xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-300">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900 transition-colors duration-200">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-6">
                Votre sécurité est notre priorité
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
                Nous utilisons les technologies les plus avancées pour protéger vos données et vos transactions.
              </p>
              <div className="space-y-4">
                {[
                  "Cryptage SSL/TLS de niveau bancaire",
                  "Authentification à deux facteurs",
                  "Surveillance 24/7 des transactions",
                  "Conformité aux normes internationales"
                ].map((item, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <FaCheckCircle className="text-green-500 text-xl flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-blue-400 rounded-3xl blur-3xl opacity-20"></div>
              <img 
                src="https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&h=600&fit=crop" 
                alt="Security" 
                className="relative rounded-3xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-purple-600 dark:bg-gradient-to-r dark:from-gray-800 dark:to-gray-900 transition-colors duration-200">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Prêt à commencer ?
          </h2>
          <p className="text-xl text-blue-100 dark:text-gray-300 mb-8">
            Rejoignez des milliers d'utilisateurs qui font confiance à MiniBank
          </p>
          <Link to="/login" className="inline-block bg-white dark:bg-blue-600 text-blue-600 dark:text-white px-8 py-4 rounded-lg font-bold text-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all">
            Ouvrir un compte maintenant
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">MB</span>
                </div>
                <span className="text-xl font-bold">MiniBank</span>
              </div>
              <p className="text-gray-400">Votre partenaire bancaire de confiance</p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Services</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition">Comptes</a></li>
                <li><a href="#" className="hover:text-white transition">Transferts</a></li>
                <li><a href="#" className="hover:text-white transition">Dépôts</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition">Centre d'aide</a></li>
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
                <li><a href="#" className="hover:text-white transition">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Légal</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition">Confidentialité</a></li>
                <li><a href="#" className="hover:text-white transition">Conditions</a></li>
                <li><a href="#" className="hover:text-white transition">Sécurité</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>&copy; 2026 MiniBank. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Home
