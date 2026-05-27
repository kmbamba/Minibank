const rateLimit = require('express-rate-limit')

// Limiter les tentatives de connexion
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 tentatives maximum
  message: {
    message: 'Trop de tentatives de connexion. Veuillez réessayer dans 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Ne pas compter les connexions réussies
})

// Limiter les appels API généraux
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requêtes maximum
  message: {
    message: 'Trop de requêtes. Veuillez réessayer plus tard.'
  },
  standardHeaders: true,
  legacyHeaders: false,
})

// Limiter les transactions
const transactionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 transactions maximum par minute
  message: {
    message: 'Trop de transactions. Veuillez attendre un moment.'
  },
  standardHeaders: true,
  legacyHeaders: false,
})

// Limiter la création d'utilisateurs
const createUserLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  max: 20, // 20 créations maximum par heure
  message: {
    message: 'Trop de créations d\'utilisateurs. Veuillez réessayer plus tard.'
  },
  standardHeaders: true,
  legacyHeaders: false,
})

// Limiter les changements de mot de passe
const passwordChangeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  max: 3, // 3 changements maximum par heure
  message: {
    message: 'Trop de changements de mot de passe. Veuillez réessayer plus tard.'
  },
  standardHeaders: true,
  legacyHeaders: false,
})

// Limiter les uploads de fichiers
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  max: 10, // 10 uploads maximum par heure
  message: {
    message: 'Trop d\'uploads. Veuillez réessayer plus tard.'
  },
  standardHeaders: true,
  legacyHeaders: false,
})

module.exports = {
  loginLimiter,
  apiLimiter,
  transactionLimiter,
  createUserLimiter,
  passwordChangeLimiter,
  uploadLimiter
}
