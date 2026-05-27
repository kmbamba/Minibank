const Notification = require('../models/Notification.model')

// Obtenir toutes les notifications de l'utilisateur connecté
exports.getMyNotifications = async (req, res) => {
  try {
    const { limit = 50, unreadOnly = false } = req.query
    
    const notifications = await Notification.getUserNotifications(
      req.user._id,
      parseInt(limit),
      unreadOnly === 'true'
    )

    const unreadCount = await Notification.countUnread(req.user._id)

    res.json({
      success: true,
      data: {
        notifications,
        unreadCount
      }
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des notifications:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des notifications'
    })
  }
}

// Obtenir le nombre de notifications non lues
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countUnread(req.user._id)

    res.json({
      success: true,
      data: { count }
    })
  } catch (error) {
    console.error('Erreur lors du comptage:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors du comptage des notifications'
    })
  }
}

// Marquer une notification comme lue
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params

    const notification = await Notification.markAsRead(id, req.user._id)

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification non trouvée'
      })
    }

    const unreadCount = await Notification.countUnread(req.user._id)

    res.json({
      success: true,
      data: {
        notification,
        unreadCount
      }
    })
  } catch (error) {
    console.error('Erreur lors du marquage:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors du marquage de la notification'
    })
  }
}

// Marquer toutes les notifications comme lues
exports.markAllAsRead = async (req, res) => {
  try {
    await Notification.markAllAsRead(req.user._id)

    res.json({
      success: true,
      message: 'Toutes les notifications ont été marquées comme lues'
    })
  } catch (error) {
    console.error('Erreur lors du marquage:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors du marquage des notifications'
    })
  }
}

// Supprimer une notification
exports.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params

    const notification = await Notification.findOneAndDelete({
      _id: id,
      user: req.user._id
    })

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification non trouvée'
      })
    }

    res.json({
      success: true,
      message: 'Notification supprimée'
    })
  } catch (error) {
    console.error('Erreur lors de la suppression:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la notification'
    })
  }
}

// Supprimer toutes les notifications lues
exports.deleteAllRead = async (req, res) => {
  try {
    await Notification.deleteMany({
      user: req.user._id,
      read: true
    })

    res.json({
      success: true,
      message: 'Toutes les notifications lues ont été supprimées'
    })
  } catch (error) {
    console.error('Erreur lors de la suppression:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression des notifications'
    })
  }
}
