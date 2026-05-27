const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getDashboardStats,
  getDistributorStats,
  getClientStats
} = require('../controllers/stats.controller');

// Dashboard stats (Agent only)
router.get('/dashboard', protect, authorize('agent'), getDashboardStats);

// Distributor stats
router.get('/distributor', protect, authorize('distributor'), getDistributorStats);

// Client stats
router.get('/client', protect, authorize('client'), getClientStats);

module.exports = router;
