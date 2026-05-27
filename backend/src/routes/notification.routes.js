const express = require('express')
const router = express.Router()
const notificationController = require('../controllers/notification.controller')
const { protect } = require('../middleware/auth.middleware')

// Routes protégées (nécessitent une authentification)
router.use(protect)

// Obtenir mes notifications
router.get('/', notificationController.getMyNotifications)

// Obtenir le nombre de notifications non lues
router.get('/unread-count', notificationController.getUnreadCount)

// Marquer une notification comme lue
router.put('/:id/read', notificationController.markAsRead)

// Marquer toutes les notifications comme lues
router.put('/read-all', notificationController.markAllAsRead)

// Supprimer une notification
router.delete('/:id', notificationController.deleteNotification)

// Supprimer toutes les notifications lues
router.delete('/read/all', notificationController.deleteAllRead)

module.exports = router
