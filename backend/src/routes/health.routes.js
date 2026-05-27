const express = require('express')
const router = express.Router()
const mongoose = require('mongoose')
const os = require('os')

/**
 * @route   GET /health
 * @desc    Health check simple
 * @access  Public
 */
router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  })
})

/**
 * @route   GET /health/detailed
 * @desc    Health check détaillé
 * @access  Public
 */
router.get('/detailed', async (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    uptime: process.uptime(),
    services: {},
    system: {}
  }
  
  // Vérifier MongoDB
  try {
    const dbState = mongoose.connection.readyState
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    }
    
    if (dbState === 1) {
      // Ping MongoDB
      await mongoose.connection.db.admin().ping()
      health.services.mongodb = {
        status: 'connected',
        state: states[dbState]
      }
    } else {
      health.services.mongodb = {
        status: 'disconnected',
        state: states[dbState]
      }
      health.status = 'degraded'
    }
  } catch (error) {
    health.services.mongodb = {
      status: 'error',
      error: error.message
    }
    health.status = 'unhealthy'
  }
  
  // Informations système
  const memUsage = process.memoryUsage()
  health.system = {
    platform: os.platform(),
    arch: os.arch(),
    nodeVersion: process.version,
    memory: {
      total: `${Math.round(os.totalmem() / 1024 / 1024)} MB`,
      free: `${Math.round(os.freemem() / 1024 / 1024)} MB`,
      process: {
        rss: `${Math.round(memUsage.rss / 1024 / 1024)} MB`,
        heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)} MB`,
        heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)} MB`
      }
    },
    cpu: {
      cores: os.cpus().length,
      model: os.cpus()[0].model,
      loadAverage: os.loadavg()
    }
  }
  
  const statusCode = health.status === 'ok' ? 200 : 503
  res.status(statusCode).json(health)
})

/**
 * @route   GET /health/ready
 * @desc    Readiness check (pour Kubernetes)
 * @access  Public
 */
router.get('/ready', async (req, res) => {
  try {
    // Vérifier MongoDB
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        ready: false,
        reason: 'Database not connected'
      })
    }
    
    // Ping MongoDB
    await mongoose.connection.db.admin().ping()
    
    res.json({
      ready: true,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    res.status(503).json({
      ready: false,
      reason: error.message
    })
  }
})

/**
 * @route   GET /health/live
 * @desc    Liveness check (pour Kubernetes)
 * @access  Public
 */
router.get('/live', (req, res) => {
  res.json({
    alive: true,
    timestamp: new Date().toISOString()
  })
})

module.exports = router
