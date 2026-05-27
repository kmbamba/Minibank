const logger = require('../config/logger')

/**
 * Middleware pour logger toutes les requêtes HTTP
 */
const requestLogger = (req, res, next) => {
  const startTime = Date.now()

  // Logger la requête entrante
  logger.http('Incoming Request', {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('user-agent')
  })

  // Capturer la fin de la réponse
  res.on('finish', () => {
    const duration = Date.now() - startTime
    
    const logLevel = res.statusCode >= 400 ? 'warn' : 'http'
    
    logger[logLevel]('Request Completed', {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip
    })
  })

  next()
}

module.exports = requestLogger
