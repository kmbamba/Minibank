const socketIO = require('socket.io')
const jwt = require('jsonwebtoken')
const User = require('../models/User.model')

let io = null
const connectedUsers = new Map() // userId -> socketId

// Initialiser Socket.IO
const initializeSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
      credentials: true
    }
  })

  // Middleware d'authentification
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token
      
      if (!token) {
        return next(new Error('Authentication error'))
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      const user = await User.findById(decoded.id).select('-password')
      
      if (!user) {
        return next(new Error('User not found'))
      }

      socket.userId = user._id.toString()
      socket.user = user
      next()
    } catch (error) {
      next(new Error('Authentication error'))
    }
  })

  // Gestion des connexions
  io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.user.firstName} ${socket.user.lastName} (${socket.userId})`)
    
    // Enregistrer l'utilisateur connecté
    connectedUsers.set(socket.userId, socket.id)
    
    // Rejoindre une room personnelle
    socket.join(`user:${socket.userId}`)

    // Événement de déconnexion
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${socket.user.firstName} ${socket.user.lastName}`)
      connectedUsers.delete(socket.userId)
    })

    // Événement pour marquer une notification comme lue
    socket.on('notification:read', async (notificationId) => {
      try {
        const Notification = require('../models/Notification.model')
        await Notification.markAsRead(notificationId, socket.userId)
        
        // Envoyer le nouveau compte de notifications non lues
        const unreadCount = await Notification.countUnread(socket.userId)
        socket.emit('notification:unread-count', unreadCount)
      } catch (error) {
        console.error('Erreur lors du marquage de notification:', error)
      }
    })

    // Événement pour marquer toutes les notifications comme lues
    socket.on('notification:read-all', async () => {
      try {
        const Notification = require('../models/Notification.model')
        await Notification.markAllAsRead(socket.userId)
        socket.emit('notification:unread-count', 0)
      } catch (error) {
        console.error('Erreur lors du marquage de toutes les notifications:', error)
      }
    })
  })

  return io
}

// Envoyer une notification à un utilisateur spécifique
const sendNotificationToUser = async (userId, notification) => {
  if (!io) {
    console.error('Socket.IO not initialized')
    return
  }

  try {
    // Créer la notification dans la base de données
    const Notification = require('../models/Notification.model')
    const savedNotification = await Notification.createNotification({
      user: userId,
      ...notification
    })

    if (!savedNotification) {
      console.error('Failed to save notification')
      return
    }

    // Envoyer via Socket.IO si l'utilisateur est connecté
    io.to(`user:${userId}`).emit('notification:new', savedNotification)

    // Envoyer le nouveau compte de notifications non lues
    const unreadCount = await Notification.countUnread(userId)
    io.to(`user:${userId}`).emit('notification:unread-count', unreadCount)

    console.log(`📬 Notification sent to user ${userId}:`, notification.title)
  } catch (error) {
    console.error('Error sending notification:', error)
  }
}

// Envoyer une notification à plusieurs utilisateurs
const sendNotificationToUsers = async (userIds, notification) => {
  for (const userId of userIds) {
    await sendNotificationToUser(userId, notification)
  }
}

// Vérifier si un utilisateur est connecté
const isUserConnected = (userId) => {
  return connectedUsers.has(userId)
}

// Obtenir le nombre d'utilisateurs connectés
const getConnectedUsersCount = () => {
  return connectedUsers.size
}

module.exports = {
  initializeSocket,
  sendNotificationToUser,
  sendNotificationToUsers,
  isUserConnected,
  getConnectedUsersCount
}
