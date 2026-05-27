require('dotenv').config()

// Validation des variables d'environnement
const requiredEnvVars = [
  'MONGODB_URI',
  'JWT_SECRET',
  'PORT'
]

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar])

if (missingEnvVars.length > 0 && process.env.NODE_ENV !== 'test') {
  throw new Error(`Missing required environment variables: ${missingEnvVars.join(', ')}`)
}

// Valider JWT_SECRET
if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32 && process.env.NODE_ENV !== 'test') {
  throw new Error('JWT_SECRET must be at least 32 characters long for security')
}

// Configuration
const config = {
  // Environment
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV === 'development',
  isTest: process.env.NODE_ENV === 'test',
  
  // Server
  port: parseInt(process.env.PORT) || 5000,
  
  // Database
  mongodbUri: process.env.MONGODB_URI,
  
  // JWT
  jwtSecret: process.env.JWT_SECRET,
  jwtExpire: process.env.JWT_EXPIRE || '7d',
  
  // CORS
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  
  // Upload
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880, // 5MB
  allowedFileTypes: (process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/jpg').split(','),
  
  // Email (optionnel)
  smtp: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM || 'noreply@minibank.com'
  },
  
  // Redis (optionnel)
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD
  },
  
  // Logging
  logLevel: process.env.LOG_LEVEL || 'info',
  
  // Rate Limiting
  rateLimiting: {
    enabled: process.env.RATE_LIMITING_ENABLED !== 'false',
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000, // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100
  }
}

// Afficher la configuration au démarrage (sans les secrets)
if (config.isDevelopment) {
  console.log('📋 Configuration:')
  console.log(`   Environment: ${config.nodeEnv}`)
  console.log(`   Port: ${config.port}`)
  console.log(`   MongoDB: ${config.mongodbUri.replace(/\/\/.*@/, '//***@')}`)
  console.log(`   Frontend URL: ${config.frontendUrl}`)
  console.log(`   Log Level: ${config.logLevel}`)
}

module.exports = config
