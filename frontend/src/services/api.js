import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
  updatePassword: (data) => api.put('/auth/update-password', data),
  getQRCode: () => api.get('/auth/qrcode'),
}

// Users API
export const usersAPI = {
  create: (userData) => api.post('/users', userData),
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  block: (id, data) => api.put(`/users/${id}/block`, data),
  delete: (id) => api.delete(`/users/${id}`),
  uploadPhoto: (formData) => {
    return api.post('/users/upload-photo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  deletePhoto: () => api.delete('/users/upload-photo'),
  getPhotoUrl: (filename) => {
    if (!filename) return null
    return `${API_URL.replace('/api', '')}/api/users/photo/${filename}`
  },
}

// Transactions API
export const transactionsAPI = {
  deposit: (data) => api.post('/transactions/deposit', data),
  withdrawal: (data) => api.post('/transactions/withdrawal', data),
  transfer: (data) => api.post('/transactions/transfer', data),
  getAll: (params) => api.get('/transactions', { params }),
  getById: (id) => api.get(`/transactions/${id}`),
  cancel: (id, data) => api.put(`/transactions/${id}/cancel`, data),
  getStats: () => api.get('/transactions/stats'),
}

// Accounts API
export const accountsAPI = {
  getBalance: () => api.get('/accounts/balance'),
  creditDistributor: (data) => api.post('/accounts/credit-distributor', data),
  getSummary: () => api.get('/accounts/summary'),
  getDistributorBonus: () => api.get('/accounts/distributor-bonus'),
}

// Upload API
export const uploadAPI = {
  uploadPhoto: (file) => {
    const formData = new FormData()
    formData.append('photo', file)
    return api.post('/users/upload-photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
  deletePhoto: () => api.delete('/users/photo'),
  getPhotoUrl: (filename) => {
    if (!filename) return null
    const baseURL = API_URL.replace('/api', '')
    return `${baseURL}/api/users/photo/${filename}`
  },
}

// Stats API
export const statsAPI = {
  getDashboardStats: () => api.get('/stats/dashboard'),
  getDistributorStats: () => api.get('/stats/distributor'),
  getClientStats: () => api.get('/stats/client'),
}

// Security API
export const securityAPI = {
  getMyLogs: (params) => api.get('/security/my-logs', { params }),
  getUserLogs: (userId, params) => api.get(`/security/user/${userId}`, { params }),
  checkSuspicious: () => api.get('/security/check-suspicious'),
  getStats: () => api.get('/security/stats'),
}

// Notifications API
export const notificationsAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
  deleteAllRead: () => api.delete('/notifications/read/all'),
}

export default api
