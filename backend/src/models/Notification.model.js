const mongoose = require('mongoose')

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    required: true,
    enum: [
      'transaction_received',
      'transaction_sent',
      'deposit_completed',
      'withdrawal_completed',
      'transaction_cancelled',
      'account_blocked',
      'account_unblocked',
      'password_changed',
      'profile_updated',
      'distributor_credited',
      'bonus_received'
    ]
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  data: {
    type: mongoose.Schema.Types.Mixed
  },
  read: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  }
}, {
  timestamps: true
})

// Index pour recherche rapide
notificationSchema.index({ user: 1, read: 1, createdAt: -1 })

// Méthode statique pour créer une notification
notificationSchema.statics.createNotification = async function(data) {
  try {
    const notification = new this(data)
    await notification.save()
    return notification
  } catch (error) {
    console.error('Erreur lors de la création de la notification:', error)
    return null
  }
}

// Méthode statique pour obtenir les notifications d'un utilisateur
notificationSchema.statics.getUserNotifications = async function(userId, limit = 50, unreadOnly = false) {
  const query = { user: userId }
  if (unreadOnly) {
    query.read = false
  }
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean()
}

// Méthode statique pour compter les notifications non lues
notificationSchema.statics.countUnread = async function(userId) {
  return this.countDocuments({ user: userId, read: false })
}

// Méthode statique pour marquer comme lu
notificationSchema.statics.markAsRead = async function(notificationId, userId) {
  return this.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { read: true, readAt: new Date() },
    { new: true }
  )
}

// Méthode statique pour marquer toutes comme lues
notificationSchema.statics.markAllAsRead = async function(userId) {
  return this.updateMany(
    { user: userId, read: false },
    { read: true, readAt: new Date() }
  )
}

const Notification = mongoose.model('Notification', notificationSchema)

module.exports = Notification
