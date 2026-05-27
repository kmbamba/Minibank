const Joi = require('joi')

const createUserSchema = Joi.object({
  firstName: Joi.string()
    .min(2)
    .max(50)
    .required()
    .messages({
      'string.min': 'Le prénom doit contenir au moins 2 caractères',
      'string.max': 'Le prénom ne peut pas dépasser 50 caractères',
      'any.required': 'Le prénom est requis'
    }),
  
  lastName: Joi.string()
    .min(2)
    .max(50)
    .required()
    .messages({
      'string.min': 'Le nom doit contenir au moins 2 caractères',
      'string.max': 'Le nom ne peut pas dépasser 50 caractères',
      'any.required': 'Le nom est requis'
    }),
  
  phoneNumber: Joi.string()
    .pattern(/^[0-9]{9}$/)
    .required()
    .messages({
      'string.pattern.base': 'Le numéro de téléphone doit contenir 9 chiffres',
      'any.required': 'Le numéro de téléphone est requis'
    }),
  
  password: Joi.string()
    .min(6)
    .required()
    .messages({
      'string.min': 'Le mot de passe doit contenir au moins 6 caractères',
      'any.required': 'Le mot de passe est requis'
    }),
  
  role: Joi.string()
    .valid('client', 'distributor', 'agent')
    .required()
    .messages({
      'any.only': 'Le rôle doit être client, distributor ou agent',
      'any.required': 'Le rôle est requis'
    }),
  
  address: Joi.string()
    .min(5)
    .max(200)
    .required()
    .messages({
      'string.min': 'L\'adresse doit contenir au moins 5 caractères',
      'string.max': 'L\'adresse ne peut pas dépasser 200 caractères',
      'any.required': 'L\'adresse est requise'
    }),
  
  email: Joi.string()
    .email()
    .optional()
    .allow('')
    .messages({
      'string.email': 'L\'email n\'est pas valide'
    }),
  
  initialBalance: Joi.number()
    .integer()
    .min(0)
    .optional()
    .messages({
      'number.base': 'Le solde initial doit être un nombre',
      'number.integer': 'Le solde initial doit être un nombre entier',
      'number.min': 'Le solde initial ne peut pas être négatif'
    })
})

const updateUserSchema = Joi.object({
  firstName: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .messages({
      'string.min': 'Le prénom doit contenir au moins 2 caractères',
      'string.max': 'Le prénom ne peut pas dépasser 50 caractères'
    }),
  
  lastName: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .messages({
      'string.min': 'Le nom doit contenir au moins 2 caractères',
      'string.max': 'Le nom ne peut pas dépasser 50 caractères'
    }),
  
  address: Joi.string()
    .min(5)
    .max(200)
    .optional()
    .messages({
      'string.min': 'L\'adresse doit contenir au moins 5 caractères',
      'string.max': 'L\'adresse ne peut pas dépasser 200 caractères'
    }),
  
  email: Joi.string()
    .email()
    .optional()
    .allow('')
    .messages({
      'string.email': 'L\'email n\'est pas valide'
    })
})

module.exports = {
  createUserSchema,
  updateUserSchema
}
