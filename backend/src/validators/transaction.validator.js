const Joi = require('joi')

const transferSchema = Joi.object({
  recipientAccountNumber: Joi.string()
    .pattern(/^MB[0-9]{8}$/)
    .required()
    .messages({
      'string.pattern.base': 'Numéro de compte invalide (format: MB12345678)',
      'any.required': 'Le numéro de compte du destinataire est requis'
    }),
  
  amount: Joi.number()
    .integer()
    .min(100)
    .max(10000000)
    .required()
    .messages({
      'number.base': 'Le montant doit être un nombre',
      'number.integer': 'Le montant doit être un nombre entier',
      'number.min': 'Le montant minimum est de 100 FCFA',
      'number.max': 'Le montant maximum est de 10,000,000 FCFA',
      'any.required': 'Le montant est requis'
    }),
  
  description: Joi.string()
    .max(200)
    .optional()
    .allow('')
    .messages({
      'string.max': 'La description ne peut pas dépasser 200 caractères'
    })
})

const depositSchema = Joi.object({
  accountNumber: Joi.string()
    .pattern(/^MB[0-9]{8}$/)
    .required()
    .messages({
      'string.pattern.base': 'Numéro de compte invalide (format: MB12345678)',
      'any.required': 'Le numéro de compte est requis'
    }),
  
  amount: Joi.number()
    .integer()
    .min(100)
    .max(10000000)
    .required()
    .messages({
      'number.base': 'Le montant doit être un nombre',
      'number.integer': 'Le montant doit être un nombre entier',
      'number.min': 'Le montant minimum est de 100 FCFA',
      'number.max': 'Le montant maximum est de 10,000,000 FCFA',
      'any.required': 'Le montant est requis'
    })
})

const withdrawalSchema = Joi.object({
  accountNumber: Joi.string()
    .pattern(/^MB[0-9]{8}$/)
    .required()
    .messages({
      'string.pattern.base': 'Numéro de compte invalide (format: MB12345678)',
      'any.required': 'Le numéro de compte est requis'
    }),
  
  amount: Joi.number()
    .integer()
    .min(100)
    .max(10000000)
    .required()
    .messages({
      'number.base': 'Le montant doit être un nombre',
      'number.integer': 'Le montant doit être un nombre entier',
      'number.min': 'Le montant minimum est de 100 FCFA',
      'number.max': 'Le montant maximum est de 10,000,000 FCFA',
      'any.required': 'Le montant est requis'
    })
})

const creditDistributorSchema = Joi.object({
  distributorId: Joi.string()
    .required()
    .messages({
      'any.required': 'L\'ID du distributeur est requis'
    }),
  
  amount: Joi.number()
    .integer()
    .min(1000)
    .max(50000000)
    .required()
    .messages({
      'number.base': 'Le montant doit être un nombre',
      'number.integer': 'Le montant doit être un nombre entier',
      'number.min': 'Le montant minimum est de 1,000 FCFA',
      'number.max': 'Le montant maximum est de 50,000,000 FCFA',
      'any.required': 'Le montant est requis'
    })
})

module.exports = {
  transferSchema,
  depositSchema,
  withdrawalSchema,
  creditDistributorSchema
}
