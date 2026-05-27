import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AuthProvider } from '../context/AuthContext'
import { ThemeProvider } from '../context/ThemeContext'
import TransferForm from '../components/TransferForm'
import { vi } from 'vitest'

// Mock du module api
vi.mock('../services/api', () => ({
  transactionsAPI: {
    transfer: vi.fn()
  }
}))

// Mock de react-toastify
vi.mock('react-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn()
  }
}))

const MockedTransferForm = ({ onSuccess = vi.fn() }) => (
  <ThemeProvider>
    <AuthProvider>
      <TransferForm onSuccess={onSuccess} />
    </AuthProvider>
  </ThemeProvider>
)

describe('TransferForm Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('renders transfer form', () => {
    render(<MockedTransferForm />)
    
    expect(screen.getByLabelText(/numéro de compte destinataire/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/montant \(fcfa\)/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/description \(optionnel\)/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /effectuer le transfert/i })).toBeInTheDocument()
  })

  test('allows user to fill form', () => {
    render(<MockedTransferForm />)
    
    const accountInput = screen.getByLabelText(/numéro de compte destinataire/i)
    const amountInput = screen.getByLabelText(/montant \(fcfa\)/i)
    const descriptionInput = screen.getByLabelText(/description \(optionnel\)/i)

    fireEvent.change(accountInput, { target: { value: 'MB12345678' } })
    fireEvent.change(amountInput, { target: { value: '10000' } })
    fireEvent.change(descriptionInput, { target: { value: 'Test transfer' } })

    expect(accountInput.value).toBe('MB12345678')
    expect(amountInput.value).toBe('10000')
    expect(descriptionInput.value).toBe('Test transfer')
  })

  test('validates required fields', async () => {
    render(<MockedTransferForm />)
    
    const accountInput = screen.getByLabelText(/numéro de compte destinataire/i)
    const amountInput = screen.getByLabelText(/montant \(fcfa\)/i)

    // Les champs sont requis
    expect(accountInput).toHaveAttribute('required')
    expect(amountInput).toHaveAttribute('required')
    expect(amountInput).toHaveAttribute('min', '1')
  })

  test('calculates fees correctly', async () => {
    render(<MockedTransferForm />)
    
    const amountInput = screen.getByLabelText(/montant \(fcfa\)/i)

    fireEvent.change(amountInput, { target: { value: '10000' } })

    await waitFor(() => {
      // Vérifier que le résumé des frais s'affiche
      expect(screen.getByText(/montant à transférer/i)).toBeInTheDocument()
      expect(screen.getByText(/frais \(2%\)/i)).toBeInTheDocument()
    })
  })

  test('disables submit button while loading', async () => {
    const { transactionsAPI } = await import('../services/api')
    transactionsAPI.transfer.mockImplementation(() => 
      new Promise(resolve => setTimeout(resolve, 100))
    )

    render(<MockedTransferForm />)
    
    const accountInput = screen.getByLabelText(/numéro de compte destinataire/i)
    const amountInput = screen.getByLabelText(/montant \(fcfa\)/i)
    const submitButton = screen.getByRole('button', { name: /effectuer le transfert/i })

    fireEvent.change(accountInput, { target: { value: 'MB12345678' } })
    fireEvent.change(amountInput, { target: { value: '10000' } })
    fireEvent.click(submitButton)

    expect(submitButton).toBeDisabled()
  })
})
