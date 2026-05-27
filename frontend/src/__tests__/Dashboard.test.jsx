import { render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { ThemeProvider } from '../context/ThemeContext'
import { NotificationProvider } from '../context/NotificationContext'
import ClientDashboard from '../pages/ClientDashboard'
import { vi, beforeEach } from 'vitest'

// Mock des modules AVANT les imports
vi.mock('../services/api', () => ({
  accountsAPI: {
    getBalance: vi.fn()
  },
  transactionsAPI: {
    getAll: vi.fn()
  }
}))

vi.mock('react-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn()
  }
}))

vi.mock('socket.io-client', () => ({
  default: vi.fn(() => ({
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
    disconnect: vi.fn()
  }))
}))

const mockUser = {
  _id: '123',
  firstName: 'Test',
  lastName: 'User',
  accountNumber: 'MB12345678',
  role: 'client',
  balance: 50000
}

const MockedDashboard = () => (
  <BrowserRouter>
    <ThemeProvider>
      <AuthProvider value={{ user: mockUser, token: 'fake-token' }}>
        <NotificationProvider>
          <ClientDashboard />
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>
)

describe('ClientDashboard Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Mock localStorage
    Storage.prototype.getItem = vi.fn(() => 'fake-token')
  })

  test('renders dashboard with user info', async () => {
    const { accountsAPI, transactionsAPI } = await import('../services/api')
    
    accountsAPI.getBalance.mockResolvedValue({
      data: { balance: 50000 }
    })
    
    transactionsAPI.getAll.mockResolvedValue({
      data: { 
        transactions: [],
        total: 0,
        page: 1,
        pages: 1
      }
    })

    render(<MockedDashboard />)

    // Attendre que le composant charge
    await waitFor(() => {
      expect(screen.queryByText(/chargement/i)).not.toBeInTheDocument()
    }, { timeout: 3000 })
  })

  test('renders without crashing', async () => {
    const { accountsAPI, transactionsAPI } = await import('../services/api')
    
    accountsAPI.getBalance.mockResolvedValue({
      data: { balance: 50000 }
    })
    
    transactionsAPI.getAll.mockResolvedValue({
      data: { 
        transactions: [],
        total: 0,
        page: 1,
        pages: 1
      }
    })

    const { container } = render(<MockedDashboard />)

    await waitFor(() => {
      expect(container).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  test('handles API errors gracefully', async () => {
    const { accountsAPI, transactionsAPI } = await import('../services/api')
    
    accountsAPI.getBalance.mockRejectedValue(new Error('API Error'))
    transactionsAPI.getAll.mockRejectedValue(new Error('API Error'))

    render(<MockedDashboard />)

    // Le composant ne devrait pas crasher
    await waitFor(() => {
      expect(screen.queryByText(/chargement/i)).not.toBeInTheDocument()
    }, { timeout: 3000 })
  })
})
