const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const { detectLanguage } = require('./middleware/language.middleware');
const path = require('path');

const app = express();

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ne pas utiliser morgan en mode test
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.use(mongoSanitize());
app.use(detectLanguage);

// Rate limiting - Plus permissif en développement et test
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 10000 : 1000,
  message: { 
    success: false, 
    message: 'Too many requests, please try again later.' 
  }
});
app.use('/api/', limiter);

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/users', require('./routes/upload.routes'));
app.use('/api/transactions', require('./routes/transaction.routes'));
app.use('/api/accounts', require('./routes/account.routes'));
app.use('/api/stats', require('./routes/stats.routes'));
app.use('/api/security', require('./routes/securityLog.routes'));
app.use('/api/notifications', require('./routes/notification.routes'));

// Serve uploaded photos
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use(require('./middleware/error.middleware'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

module.exports = app;
