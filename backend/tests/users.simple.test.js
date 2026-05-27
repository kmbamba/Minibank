const request = require('supertest')
const app = require('../src/app')
const User = require('../src/models/User.model')

describe('Users API - Simple Tests', () => {
  let agentToken

  beforeEach(async () => {
    // Ne pas hasher manuellement - le modèle le fait automatiquement
    const agent = await User.create({
      firstName: 'Agent',
      lastName: 'Test',
      phoneNumber: '771111111',
      password: 'password123', // Mot de passe en clair - sera hashé par le modèle
      role: 'agent',
      accountNumber: 'MB11111111',
      address: 'Test Address',
      identityCardNumber: '1111111111111',
      dateOfBirth: new Date('1985-01-01')
    })

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        phoneNumber: '771111111',
        password: 'password123'
      })
    agentToken = loginResponse.body.token
  })

  test('Should get users list', async () => {
    const response = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${agentToken}`)

    expect(response.status).toBe(200)
    expect(response.body).toHaveProperty('users')
  }, 10000)
})
