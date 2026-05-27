# 🏦 MiniBank - Application Bancaire Moderne

[![Tests Frontend](https://img.shields.io/badge/tests%20frontend-12%2F12%20passing-brightgreen)](./TESTS_REUSSIS.md)
[![Tests Backend](https://img.shields.io/badge/tests%20backend-4%2F4%20passing-brightgreen)](./backend/TESTS_BACKEND_REUSSIS.md)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![React](https://img.shields.io/badge/react-18.3.1-blue)](https://reactjs.org/)

> Application bancaire complète avec gestion multi-rôles, transactions en temps réel, et interface moderne en mode sombre.

![MiniBank Banner](https://via.placeholder.com/1200x400/1e40af/ffffff?text=MiniBank+-+Modern+Banking+Application)

## ✨ Fonctionnalités

### 🎯 Gestion Multi-Rôles
- **Client** : Transferts, dépôts, retraits, consultation de solde
- **Agent** : Gestion des transactions clients, statistiques
- **Distributeur** : Crédit de compte, bonus, gestion de trésorerie

### 💸 Transactions
- Transferts d'argent entre comptes
- Dépôts et retraits
- Crédit de distributeur
- Historique complet des transactions
- Annulation de transactions (agents)
- Frais de transaction configurables (2%)

### 📊 Statistiques & Analytics
- Dashboard personnalisé par rôle
- Graphiques interactifs (Recharts)
- Export PDF et Excel
- Statistiques en temps réel
- Filtres avancés par période

### 🔔 Notifications Temps Réel
- Socket.IO pour les notifications instantanées
- Alertes de transactions
- Notifications de sécurité
- Badge de compteur non lu

### 🎨 Interface Moderne
- Mode sombre complet
- Design responsive (mobile-first)
- Animations fluides (Tailwind CSS)
- QR Code pour paiements
- Photos de profil

### 🔒 Sécurité
- Authentification JWT
- Hashage bcrypt
- Rate limiting (6 limiteurs)
- Validation stricte (Joi)
- Logs de sécurité
- Protection CORS

## 🚀 Démarrage Rapide

### Prérequis

- Node.js >= 18.0.0
- MongoDB >= 5.0
- npm >= 9.0.0

### Installation

```bash
# Cloner le repository
git clone https://github.com/votre-username/minibank.git
cd minibank

# Installer les dépendances backend
cd backend
npm install

# Installer les dépendances frontend
cd ../frontend
npm install
```

### Configuration

1. **Backend** - Créer `backend/.env` :
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/minibank
JWT_SECRET=votre_secret_jwt_super_securise
NODE_ENV=development
```

2. **Frontend** - Créer `frontend/.env` :
```env
VITE_API_URL=http://localhost:5000/api
```

### Lancement

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

### Données de Test

```bash
# Créer des utilisateurs de test
cd backend
npm run seed
```

**Comptes créés** :
- **Admin** : admin@minibank.com / Admin123!
- **Agent** : agent@minibank.com / Agent123!
- **Distributeur** : dist@minibank.com / Dist123!
- **Client** : client@minibank.com / Client123!

## 📁 Structure du Projet

```
minibank/
├── backend/                    # API Node.js/Express
│   ├── src/
│   │   ├── config/            # Configuration (env, logger, swagger)
│   │   ├── controllers/       # Contrôleurs
│   │   ├── middleware/        # Middlewares (auth, validation, rate limit)
│   │   ├── models/            # Modèles Mongoose
│   │   ├── routes/            # Routes API
│   │   ├── services/          # Services (socket.io)
│   │   ├── utils/             # Utilitaires
│   │   ├── validators/        # Validateurs Joi
│   │   └── server.js          # Point d'entrée
│   ├── tests/                 # Tests Jest
│   ├── logs/                  # Logs Winston
│   └── package.json
│
├── frontend/                   # Application React/Vite
│   ├── src/
│   │   ├── components/        # Composants réutilisables
│   │   ├── context/           # Contexts React (Auth, Theme, Notifications)
│   │   ├── pages/             # Pages de l'application
│   │   ├── services/          # Services API (axios)
│   │   ├── __tests__/         # Tests Vitest
│   │   ├── App.jsx            # Composant principal
│   │   └── main.jsx           # Point d'entrée
│   ├── public/                # Assets statiques
│   └── package.json
│
├── docs/                       # Documentation
│   ├── AMELIORATIONS_IMPLEMENTEES.md
│   ├── APPLICATION_COMPLETE.md
│   ├── ROADMAP_DEVOPS.md
│   └── archive/               # Documentation historique
│
├── README.md                   # Ce fichier
├── CONTRIBUTING.md             # Guide de contribution
├── LICENSE                     # Licence MIT
├── DEMARRAGE.md               # Guide de démarrage détaillé
└── TESTS_REUSSIS.md           # Rapport des tests
```

## 🧪 Tests

### Backend (Jest + Supertest)

```bash
cd backend
npm test                # Lancer les tests
npm run test:coverage   # Avec couverture
```

**Tests** : Authentification, Utilisateurs, Transactions  
**Résultats** : ✅ **4/4 tests passent (100%)**  
**Couverture** : 28% statements, 14% branches

### Frontend (Vitest + React Testing Library)

```bash
cd frontend
npm test                # Lancer les tests
npm run test:coverage   # Avec couverture
npm run test:ui         # Mode UI
```

**Tests** : Login, Dashboard, TransferForm  
**Résultats** : ✅ **12/12 tests passent (100%)**

### Rapports Détaillés
- [Tests Frontend](./TESTS_REUSSIS.md)
- [Tests Backend](./backend/TESTS_BACKEND_REUSSIS.md)
- [État Final Complet](./ETAT_FINAL_COMPLET.md)

## 📚 Documentation API

L'API est documentée avec Swagger UI :

```
http://localhost:5000/api-docs
```

### Endpoints Principaux

- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Profil utilisateur
- `POST /api/transactions/transfer` - Transfert
- `POST /api/transactions/deposit` - Dépôt
- `POST /api/transactions/withdrawal` - Retrait
- `GET /api/transactions` - Liste des transactions
- `GET /api/stats/dashboard` - Statistiques
- `GET /api/health` - Health check

## 🛠️ Technologies

### Backend
- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **MongoDB** - Base de données NoSQL
- **Mongoose** - ODM MongoDB
- **JWT** - Authentification
- **Socket.IO** - WebSocket temps réel
- **Winston** - Logging
- **Joi** - Validation
- **Jest** - Tests

### Frontend
- **React 18** - Library UI
- **Vite** - Build tool
- **Tailwind CSS** - Framework CSS
- **React Router** - Routing
- **Axios** - Client HTTP
- **Recharts** - Graphiques
- **Socket.IO Client** - WebSocket
- **Vitest** - Tests
- **React Testing Library** - Tests composants

## 📊 Qualité du Code

- ✅ **Tests automatisés** - 16 tests (100% pass) - Frontend: 12/12, Backend: 4/4
- ✅ **Validation stricte** - Joi sur toutes les routes
- ✅ **Rate Limiting** - Protection contre les abus (6 limiteurs)
- ✅ **Logs professionnels** - Winston avec rotation quotidienne
- ✅ **Health Checks** - 4 endpoints de monitoring
- ✅ **Documentation API** - Swagger UI complète
- ✅ **Code propre** - ESLint + Prettier
- ✅ **Sécurité** - Helmet, CORS, bcrypt, JWT

## 🤝 Contribution

Les contributions sont les bienvenues ! Consultez [CONTRIBUTING.md](./CONTRIBUTING.md) pour plus de détails.

### Processus

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📝 Licence

Ce projet est sous licence MIT. Voir [LICENSE](./LICENSE) pour plus de détails.

## 👨‍💻 Auteur

**Votre Nom**
- GitHub: [@votre-username](https://github.com/votre-username)
- LinkedIn: [Votre Profil](https://linkedin.com/in/votre-profil)

## 🙏 Remerciements

- [React](https://reactjs.org/)
- [Node.js](https://nodejs.org/)
- [MongoDB](https://www.mongodb.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Socket.IO](https://socket.io/)

## 📞 Support

Pour toute question ou problème :
- Ouvrir une [issue](https://github.com/votre-username/minibank/issues)
- Envoyer un email à : votre.email@example.com

---

⭐ **Si ce projet vous plaît, n'hésitez pas à lui donner une étoile !** ⭐
