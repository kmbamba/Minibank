// Middleware pour détecter la langue préférée de l'utilisateur
exports.detectLanguage = (req, res, next) => {
  // Vérifier le header Accept-Language
  const acceptLanguage = req.headers['accept-language'] || 'fr'
  
  // Extraire la langue principale (fr, en, etc.)
  const lang = acceptLanguage.split(',')[0].split('-')[0].toLowerCase()
  
  // Définir la langue (par défaut: français)
  req.lang = ['fr', 'en'].includes(lang) ? lang : 'fr'
  
  next()
}
