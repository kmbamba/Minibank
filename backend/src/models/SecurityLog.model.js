const mongoose = require('mongoose')

const securityLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  action: {
    type: String,
    required: true,
    enum: [
      'login',
      'logout',
      'password_change',
      'profile_update',
      'failed_login',
      'account_blocked',
      'account_unblocked'
    ]
  },
  ipAddress: {
    type: String,
    required: true
  },
  userAgent: {
    type: String,
    required: true
  },
  browser: {
    name: String,
    version: String
  },
  os: {
    name: String,
    version: String
  },
  device: {
    type: String,
    enum: ['desktop', 'mobile', 'tablet', 'unknown']
  },
  location: {
    country: String,
    city: String,
    timezone: String
  },
  success: {
    type: Boolean,
    default: true
  },
  failureReason: {
    type: String
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
})

// Index pour recherche rapide
securityLogSchema.index({ user: 1, createdAt: -1 })
securityLogSchema.index({ action: 1, createdAt: -1 })
securityLogSchema.index({ ipAddress: 1 })

// Méthode statique pour créer un log
securityLogSchema.statics.createLog = async function(data) {
  try {
    const log = new this(data)
    await log.save()
    return log
  } catch (error) {
    console.error('Erreur lors de la création du log de sécurité:', error)
    // Ne pas bloquer l'application si le log échoue
    return null
  }
}

// Méthode statique pour obtenir les logs d'un utilisateur
securityLogSchema.statics.getUserLogs = async function(userId, limit = 50) {
  return this.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean()
}

// Méthode statique pour détecter les connexions suspectes
securityLogSchema.statics.detectSuspiciousActivity = async function(userId) {
  const recentLogs = await this.find({
    user: userId,
    action: 'login',
    success: true,
    createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Dernières 24h
  }).sort({ createdAt: -1 }).limit(10)

  if (recentLogs.length < 2) return { suspicious: false }

  // Vérifier les IPs différentes
  const uniqueIPs = [...new Set(recentLogs.map(log => log.ipAddress))]
  
  // Vérifier les localisations différentes
  const uniqueCountries = [...new Set(recentLogs.map(log => log.location?.country).filter(Boolean))]

  const suspicious = uniqueIPs.length > 3 || uniqueCountries.length > 2

  return {
    suspicious,
    reason: suspicious ? 'Connexions depuis plusieurs localisations différentes' : null,
    uniqueIPs: uniqueIPs.length,
    uniqueCountries: uniqueCountries.length
  }
}

const SecurityLog = mongoose.model('SecurityLog', securityLogSchema)

module.exports = SecurityLog
