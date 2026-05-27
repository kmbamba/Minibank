const request = require('supertest')
const app = require('../src/app')
const User = require('../src/models/User.model')

describe('Authentication API', () => {
  let testUser

  beforeEach(async () => {
    // Créer un utilisateur de test
    // Ne pas hasher manuellement - le modèle le fait automatiquement
    testUser = await User.create({
      firstName: 'Test',
      lastName: 'User',
      phoneNumber: '771234567',
      password: 'password123', // Mot de passe en clair - sera hashé par le modèle
      role: 'client',
      accountNumber: 'MB12345678',
      address: 'Test Address',
      balance: 10000,
      identityCardNumber: '1234567890123',
      dateOfBirth: new Date('1990-01-01')
    })
  })

  describe('POST /api/auth/login', () => {
    test('Should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          phoneNumber: '771234567',
          password: 'password123'
        })

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('token')
      expect(response.body.user).toHaveProperty('role', 'client')
    }, 10000)

    test('Should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          phoneNumber: '771234567',
          password: 'wrongpassword'
        })

      expect(response.status).toBe(401)
    }, 10000)
  })
})
