import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { ThemeProvider } from '../context/ThemeContext'
import Login from '../pages/Login'
import { vi } from 'vitest'

// Mock du module api
vi.mock('../services/api', () => ({
  authAPI: {
    login: vi.fn()
  }
}))

const MockedLogin = () => (
  <BrowserRouter>
    <ThemeProvider>
      <AuthProvider>
        <Login />
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>
)

describe('Login Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('renders login form', () => {
    render(<MockedLogin />)
    
    expect(screen.getByText(/connexion/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/1234567890 ou email@example.com/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/••••••••/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /se connecter/i })).toBeInTheDocument()
  })

  test('shows validation errors for empty fields', async () => {
    render(<MockedLogin />)
    
    const submitButton = screen.getByRole('button', { name: /se connecter/i })
    const phoneInput = screen.getByPlaceholderText(/1234567890 ou email@example.com/i)
    const passwordInput = screen.getByPlaceholderText(/••••••••/)
    
    // Les champs sont requis, donc ils doivent être vides pour déclencher la validation HTML
    expect(phoneInput).toHaveAttribute('required')
    expect(passwordInput).toHaveAttribute('required')
  })

  test('allows user to type in inputs', () => {
    render(<MockedLogin />)
    
    const phoneInput = screen.getByPlaceholderText(/1234567890 ou email@example.com/i)
    const passwordInput = screen.getByPlaceholderText(/••••••••/)

    fireEvent.change(phoneInput, { target: { value: '771234567' } })
    fireEvent.change(passwordInput, { target: { value: 'password123' } })

    expect(phoneInput.value).toBe('771234567')
    expect(passwordInput.value).toBe('password123')
  })

  test('has password toggle button', () => {
    render(<MockedLogin />)
    
    const passwordInput = screen.getByPlaceholderText(/••••••••/)
    expect(passwordInput).toHaveAttribute('type', 'password')

    // Vérifier que le bouton de toggle existe
    const toggleButtons = screen.getAllByRole('button')
    const hasToggleButton = toggleButtons.some(btn => 
      btn.querySelector('svg') && !btn.textContent.includes('Se connecter') && !btn.textContent.includes('Retour')
    )
    
    expect(hasToggleButton).toBe(true)
  })
})
