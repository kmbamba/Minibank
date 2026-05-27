const request = require('supertest')
const app = require('../src/app')
const User = require('../src/models/User.model')

describe('Transactions API - Simple Tests', () => {
  let clientToken

  beforeEach(async () => {
    // Ne pas hasher manuellement - le modèle le fait automatiquement
    await User.create({
      firstName: 'Client',
      lastName: 'Test',
      phoneNumber: '772222222',
      password: 'password123', // Mot de passe en clair - sera hashé par le modèle
      role: 'client',
      accountNumber: 'MB22222222',
      address: 'Test Address',
      balance: 50000,
      identityCardNumber: '2222222222222',
      dateOfBirth: new Date('1992-01-01')
    })

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        phoneNumber: '772222222',
        password: 'password123'
      })
    clientToken = loginResponse.body.token
  })

  test('Should get transactions list', async () => {
    const response = await request(app)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${clientToken}`)

    expect(response.status).toBe(200)
    expect(response.body).toHaveProperty('transactions')
  }, 10000)
})
