const Joi = require('joi')

const loginSchema = Joi.object({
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
    })
})

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string()
    .required()
    .messages({
      'any.required': 'Le mot de passe actuel est requis'
    }),
  
  newPassword: Joi.string()
    .min(6)
    .required()
    .messages({
      'string.min': 'Le nouveau mot de passe doit contenir au moins 6 caractères',
      'any.required': 'Le nouveau mot de passe est requis'
    })
})

module.exports = {
  loginSchema,
  changePasswordSchema
}
