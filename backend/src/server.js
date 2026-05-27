const mongoose = require('mongoose');
const http = require('http');
const { initializeSocket } = require('./services/socket.service');
const app = require('./app');
require('dotenv').config();

const server = http.createServer(app);

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connected:', mongoose.connection.host);
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

// Start server only if not in test mode
if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 5000;

  connectDB().then(() => {
    server.listen(PORT, () => {
      console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
      
      // Initialiser Socket.IO après le démarrage du serveur
      initializeSocket(server);
      console.log('✅ Socket.IO initialized');
    });
  });
}

module.exports = app;
