const mongoose = require('mongoose')

// Configuration pour les tests
process.env.NODE_ENV = 'test'
process.env.JWT_SECRET = 'test_secret_key_for_testing_only'
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/minibank_test'

// Connexion à la base de test avant tous les tests
beforeAll(async () => {
  try {
    // Fermer toute connexion existante
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close()
    }
    
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    })
    console.log('✅ Test DB Connected')
  } catch (error) {
    console.error('❌ Test DB Connection Error:', error.message)
    throw error
  }
}, 30000)

// Nettoyer la base après chaque test
afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    const collections = mongoose.connection.collections
    for (const key in collections) {
      await collections[key].deleteMany()
    }
  }
})

// Fermer la connexion après tous les tests
afterAll(async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.dropDatabase()
      await mongoose.connection.close()
      console.log('✅ Test DB Closed')
    }
  } catch (error) {
    console.error('❌ Error closing test DB:', error.message)
  }
}, 30000)
