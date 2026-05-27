const SecurityLog = require('../models/SecurityLog.model')

// Parser le User-Agent pour extraire les informations
const parseUserAgent = (userAgent) => {
  const ua = userAgent || ''
  
  // Détecter le navigateur
  let browser = { name: 'Unknown', version: '' }
  if (ua.includes('Chrome') && !ua.includes('Edg')) {
    browser.name = 'Chrome'
    const match = ua.match(/Chrome\/(\d+\.\d+)/)
    browser.version = match ? match[1] : ''
  } else if (ua.includes('Firefox')) {
    browser.name = 'Firefox'
    const match = ua.match(/Firefox\/(\d+\.\d+)/)
    browser.version = match ? match[1] : ''
  } else if (ua.includes('Safari') && !ua.includes('Chrome')) {
    browser.name = 'Safari'
    const match = ua.match(/Version\/(\d+\.\d+)/)
    browser.version = match ? match[1] : ''
  } else if (ua.includes('Edg')) {
    browser.name = 'Edge'
    const match = ua.match(/Edg\/(\d+\.\d+)/)
    browser.version = match ? match[1] : ''
  }

  // Détecter l'OS
  let os = { name: 'Unknown', version: '' }
  if (ua.includes('Windows NT 10.0')) {
    os.name = 'Windows 10/11'
  } else if (ua.includes('Windows NT')) {
    os.name = 'Windows'
  } else if (ua.includes('Mac OS X')) {
    os.name = 'macOS'
    const match = ua.match(/Mac OS X (\d+[._]\d+)/)
    os.version = match ? match[1].replace('_', '.') : ''
  } else if (ua.includes('Android')) {
    os.name = 'Android'
    const match = ua.match(/Android (\d+\.\d+)/)
    os.version = match ? match[1] : ''
  } else if (ua.includes('iPhone') || ua.includes('iPad')) {
    os.name = 'iOS'
    const match = ua.match(/OS (\d+_\d+)/)
    os.version = match ? match[1].replace('_', '.') : ''
  } else if (ua.includes('Linux')) {
    os.name = 'Linux'
  }

  // Détecter le type d'appareil
  let device = 'desktop'
  if (ua.includes('Mobile') || ua.includes('Android')) {
    device = 'mobile'
  } else if (ua.includes('Tablet') || ua.includes('iPad')) {
    device = 'tablet'
  }

  return { browser, os, device }
}

// Obtenir l'adresse IP réelle
const getClientIP = (req) => {
  return req.headers['x-forwarded-for']?.split(',')[0].trim() ||
         req.headers['x-real-ip'] ||
         req.connection.remoteAddress ||
         req.socket.remoteAddress ||
         req.ip ||
         'Unknown'
}

// Middleware pour logger les connexions
const logSecurityEvent = async (userId, action, req, additionalData = {}) => {
  try {
    const ipAddress = getClientIP(req)
    const userAgent = req.headers['user-agent'] || 'Unknown'
    const { browser, os, device } = parseUserAgent(userAgent)

    const logData = {
      user: userId,
      action,
      ipAddress,
      userAgent,
      browser,
      os,
      device,
      success: additionalData.success !== false,
      failureReason: additionalData.failureReason,
      metadata: additionalData.metadata
    }

    // Essayer d'obtenir la localisation (optionnel)
    // Note: Pour une vraie localisation, utiliser une API comme ipapi.co ou ip-api.com
    // Pour l'instant, on laisse vide
    logData.location = {
      country: additionalData.country || null,
      city: additionalData.city || null,
      timezone: additionalData.timezone || null
    }

    await SecurityLog.createLog(logData)
  } catch (error) {
    console.error('Erreur lors du logging de sécurité:', error)
    // Ne pas bloquer l'application
  }
}

// Middleware pour vérifier les connexions suspectes
const checkSuspiciousActivity = async (req, res, next) => {
  try {
    if (req.user && req.user._id) {
      const result = await SecurityLog.detectSuspiciousActivity(req.user._id)
      
      if (result.suspicious) {
        // Ajouter un avertissement dans la réponse
        req.securityWarning = {
          message: result.reason,
          details: {
            uniqueIPs: result.uniqueIPs,
            uniqueCountries: result.uniqueCountries
          }
        }
      }
    }
  } catch (error) {
    console.error('Erreur lors de la vérification d\'activité suspecte:', error)
  }
  
  next()
}

module.exports = {
  logSecurityEvent,
  checkSuspiciousActivity,
  parseUserAgent,
  getClientIP
}
