const winston = require('winston')
const DailyRotateFile = require('winston-daily-rotate-file')
const path = require('path')

// Créer le dossier logs s'il n'existe pas
const logsDir = path.join(__dirname, '../../logs')

// Format personnalisé
const customFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
    let log = `${timestamp} [${level.toUpperCase()}]: ${message}`
    
    // Ajouter les métadonnées
    if (Object.keys(meta).length > 0) {
      log += ` ${JSON.stringify(meta)}`
    }
    
    // Ajouter la stack trace pour les erreurs
    if (stack) {
      log += `\n${stack}`
    }
    
    return log
  })
)

// Configuration du logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'minibank-api' },
  transports: [
    // Console (développement)
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        customFormat
      ),
      silent: process.env.NODE_ENV === 'test'
    }),
    
    // Fichiers rotatifs pour les erreurs
    new DailyRotateFile({
      filename: path.join(logsDir, 'error-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      level: 'error',
      maxFiles: '30d',
      maxSize: '20m',
      format: customFormat
    }),
    
    // Fichiers rotatifs pour tous les logs
    new DailyRotateFile({
      filename: path.join(logsDir, 'combined-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxFiles: '30d',
      maxSize: '20m',
      format: customFormat
    }),
    
    // Fichiers rotatifs pour les logs d'accès
    new DailyRotateFile({
      filename: path.join(logsDir, 'access-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      level: 'http',
      maxFiles: '14d',
      maxSize: '20m',
      format: customFormat
    })
  ]
})

// Méthodes helper
logger.logRequest = (req, res, duration) => {
  logger.http('HTTP Request', {
    method: req.method,
    url: req.originalUrl,
    status: res.statusCode,
    duration: `${duration}ms`,
    ip: req.ip,
    userAgent: req.get('user-agent')
  })
}

logger.logAuth = (action, userId, success, details = {}) => {
  logger.info('Authentication Event', {
    action,
    userId,
    success,
    ...details
  })
}

logger.logTransaction = (type, amount, senderId, recipientId, status) => {
  logger.info('Transaction Event', {
    type,
    amount,
    senderId,
    recipientId,
    status
  })
}

logger.logSecurity = (event, userId, details = {}) => {
  logger.warn('Security Event', {
    event,
    userId,
    ...details
  })
}

module.exports = logger
