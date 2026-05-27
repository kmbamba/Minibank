/**
 * Middleware de validation avec Joi
 * @param {Object} schema - Schéma Joi de validation
 * @returns {Function} Middleware Express
 */
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false, // Retourner toutes les erreurs
      stripUnknown: true // Supprimer les champs non définis dans le schéma
    })

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }))

      return res.status(400).json({
        message: 'Erreur de validation',
        errors
      })
    }

    // Remplacer req.body par les valeurs validées et nettoyées
    req.body = value
    next()
  }
}

module.exports = validate
