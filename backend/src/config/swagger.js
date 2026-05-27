const swaggerJsdoc = require('swagger-jsdoc')

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'MiniBank API',
      version: '1.0.0',
      description: 'API REST pour l\'application bancaire MiniBank - Gestion complète des transactions, utilisateurs et comptes',
      contact: {
        name: 'Support MiniBank',
        email: 'support@minibank.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Serveur de développement'
      },
      {
        url: 'https://api.minibank.com',
        description: 'Serveur de production'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Entrez votre token JWT'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
            firstName: { type: 'string', example: 'Jean' },
            lastName: { type: 'string', example: 'Dupont' },
            phoneNumber: { type: 'string', example: '771234567' },
            accountNumber: { type: 'string', example: 'MB12345678' },
            role: { type: 'string', enum: ['client', 'distributor', 'agent'], example: 'client' },
            address: { type: 'string', example: '123 Rue de la Paix, Dakar' },
            email: { type: 'string', example: 'jean.dupont@email.com' },
            balance: { type: 'number', example: 50000 },
            bonusBalance: { type: 'number', example: 1000 },
            profilePhoto: { type: 'string', example: 'profile-123456.jpg' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Transaction: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
            type: { type: 'string', enum: ['transfer', 'deposit', 'withdrawal', 'credit_distributor'], example: 'transfer' },
            amount: { type: 'number', example: 10000 },
            sender: { $ref: '#/components/schemas/User' },
            recipient: { $ref: '#/components/schemas/User' },
            description: { type: 'string', example: 'Paiement facture' },
            status: { type: 'string', enum: ['pending', 'completed', 'cancelled'], example: 'completed' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Message d\'erreur' },
            error: { type: 'string', example: 'Détails de l\'erreur' }
          }
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Token manquant ou invalide',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
        },
        ForbiddenError: {
          description: 'Accès refusé',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
        },
        NotFoundError: {
          description: 'Ressource non trouvée',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
        },
        ValidationError: {
          description: 'Erreur de validation',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Auth',
        description: 'Authentification et gestion des sessions'
      },
      {
        name: 'Users',
        description: 'Gestion des utilisateurs'
      },
      {
        name: 'Transactions',
        description: 'Gestion des transactions bancaires'
      },
      {
        name: 'Accounts',
        description: 'Gestion des comptes'
      },
      {
        name: 'Notifications',
        description: 'Gestion des notifications'
      },
      {
        name: 'Health',
        description: 'Health checks et monitoring'
      }
    ]
  },
  apis: ['./src/routes/*.js']
}

const specs = swaggerJsdoc(options)

module.exports = specs
