const SecurityLog = require('../models/SecurityLog.model')

// Obtenir l'historique de sécurité de l'utilisateur connecté
exports.getMySecurityLogs = async (req, res) => {
  try {
    const { limit = 50, page = 1 } = req.query
    const skip = (page - 1) * limit

    const logs = await SecurityLog.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .lean()

    const total = await SecurityLog.countDocuments({ user: req.user._id })

    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / limit)
        }
      }
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des logs:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'historique de sécurité'
    })
  }
}

// Obtenir l'historique de sécurité d'un utilisateur (Agent uniquement)
exports.getUserSecurityLogs = async (req, res) => {
  try {
    const { userId } = req.params
    const { limit = 50, page = 1 } = req.query
    const skip = (page - 1) * limit

    // Vérifier que l'utilisateur est un agent
    if (req.user.role !== 'agent') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Seuls les agents peuvent voir les logs des autres utilisateurs.'
      })
    }

    const logs = await SecurityLog.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .populate('user', 'firstName lastName phoneNumber accountNumber')
      .lean()

    const total = await SecurityLog.countDocuments({ user: userId })

    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / limit)
        }
      }
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des logs:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'historique de sécurité'
    })
  }
}

// Vérifier les activités suspectes
exports.checkSuspiciousActivity = async (req, res) => {
  try {
    const result = await SecurityLog.detectSuspiciousActivity(req.user._id)

    res.json({
      success: true,
      data: result
    })
  } catch (error) {
    console.error('Erreur lors de la vérification:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la vérification des activités suspectes'
    })
  }
}

// Obtenir les statistiques de sécurité (Agent uniquement)
exports.getSecurityStats = async (req, res) => {
  try {
    // Vérifier que l'utilisateur est un agent
    if (req.user.role !== 'agent') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé'
      })
    }

    const now = new Date()
    const last24h = new Date(now - 24 * 60 * 60 * 1000)
    const last7d = new Date(now - 7 * 24 * 60 * 60 * 1000)

    // Statistiques des dernières 24h
    const stats24h = await SecurityLog.aggregate([
      { $match: { createdAt: { $gte: last24h } } },
      {
        $group: {
          _id: '$action',
          count: { $sum: 1 }
        }
      }
    ])

    // Connexions échouées récentes
    const failedLogins = await SecurityLog.countDocuments({
      action: 'failed_login',
      createdAt: { $gte: last7d }
    })

    // Connexions réussies récentes
    const successfulLogins = await SecurityLog.countDocuments({
      action: 'login',
      success: true,
      createdAt: { $gte: last7d }
    })

    // IPs uniques des dernières 24h
    const uniqueIPs = await SecurityLog.distinct('ipAddress', {
      createdAt: { $gte: last24h }
    })

    res.json({
      success: true,
      data: {
        last24h: stats24h,
        last7d: {
          failedLogins,
          successfulLogins,
          totalLogins: failedLogins + successfulLogins
        },
        uniqueIPs: uniqueIPs.length
      }
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des stats:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques'
    })
  }
}
