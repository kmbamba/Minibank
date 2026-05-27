const express = require('express')
const router = express.Router()
const securityLogController = require('../controllers/securityLog.controller')
const { protect } = require('../middleware/auth.middleware')

// Routes protégées (nécessitent une authentification)
router.use(protect)

// Obtenir mes logs de sécurité
router.get('/my-logs', securityLogController.getMySecurityLogs)

// Vérifier les activités suspectes
router.get('/check-suspicious', securityLogController.checkSuspiciousActivity)

// Obtenir les logs d'un utilisateur (Agent uniquement)
router.get('/user/:userId', securityLogController.getUserSecurityLogs)

// Obtenir les statistiques de sécurité (Agent uniquement)
router.get('/stats', securityLogController.getSecurityStats)

module.exports = router
