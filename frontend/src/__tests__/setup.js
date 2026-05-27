import { expect, afterEach, vi, beforeAll } from 'vitest'
import { cleanup } from '@testing-library/react'
import * as matchers from '@testing-library/jest-dom/matchers'

// Étendre les matchers de Vitest avec jest-dom
expect.extend(matchers)

// Mock des variables d'environnement avant tout
beforeAll(() => {
  // Mock import.meta.env
  vi.stubGlobal('import', {
    meta: {
      env: {
        VITE_API_URL: 'http://localhost:5000/api'
      }
    }
  })
})

// Nettoyer après chaque test
afterEach(() => {
  cleanup()
})

// Mock de window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Mock de IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  takeRecords() {
    return []
  }
  unobserve() {}
}

// Mock de ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
}

// Supprimer les erreurs de console pendant les tests
global.console = {
  ...console,
  error: vi.fn(),
  warn: vi.fn(),
}
