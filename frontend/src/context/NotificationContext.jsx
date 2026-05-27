import { createContext, useState, useContext, useEffect, useCallback } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'
import { toast } from 'react-toastify'

const NotificationContext = createContext()

export const useNotifications = () => {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}

export const NotificationProvider = ({ children }) => {
  const { user, token } = useAuth()
  const [socket, setSocket] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [connected, setConnected] = useState(false)

  // Initialiser Socket.IO
  useEffect(() => {
    if (!token || !user) {
      if (socket) {
        socket.disconnect()
        setSocket(null)
        setConnected(false)
      }
      return
    }

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
    const socketUrl = API_URL.replace('/api', '')

    const newSocket = io(socketUrl, {
      auth: { token }
    })

    newSocket.on('connect', () => {
      console.log('✅ Socket.IO connected')
      setConnected(true)
    })

    newSocket.on('disconnect', () => {
      console.log('❌ Socket.IO disconnected')
      setConnected(false)
    })

    newSocket.on('connect_error', (error) => {
      console.error('Socket.IO connection error:', error)
      setConnected(false)
    })

    // Écouter les nouvelles notifications
    newSocket.on('notification:new', (notification) => {
      console.log('📬 New notification:', notification)
      
      // Ajouter la notification à la liste
      setNotifications(prev => [notification, ...prev])
      
      // Afficher un toast
      toast.info(notification.title, {
        position: 'top-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true
      })

      // Jouer un son (optionnel)
      playNotificationSound()
    })

    // Écouter les mises à jour du compteur
    newSocket.on('notification:unread-count', (count) => {
      setUnreadCount(count)
    })

    setSocket(newSocket)

    return () => {
      newSocket.disconnect()
    }
  }, [token, user])

  // Jouer un son de notification
  const playNotificationSound = () => {
    try {
      const audio = new Audio('/notification.mp3')
      audio.volume = 0.5
      audio.play().catch(err => {
        // Ignorer les erreurs de lecture audio (autoplay bloqué par le navigateur)
        console.log('Audio playback prevented:', err)
      })
    } catch (error) {
      console.log('Audio not available')
    }
  }

  // Marquer une notification comme lue
  const markAsRead = useCallback((notificationId) => {
    if (!socket) return

    socket.emit('notification:read', notificationId)
    
    // Mettre à jour localement
    setNotifications(prev =>
      prev.map(n => n._id === notificationId ? { ...n, read: true } : n)
    )
  }, [socket])

  // Marquer toutes les notifications comme lues
  const markAllAsRead = useCallback(() => {
    if (!socket) return

    socket.emit('notification:read-all')
    
    // Mettre à jour localement
    setNotifications(prev =>
      prev.map(n => ({ ...n, read: true }))
    )
    setUnreadCount(0)
  }, [socket])

  const value = {
    socket,
    connected,
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    setNotifications,
    setUnreadCount
  }

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}
