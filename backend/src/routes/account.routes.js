const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getBalance,
  creditDistributor,
  getSummary,
  getDistributorBonus
} = require('../controllers/account.controller');

// All routes require authentication
router.use(protect);

router.get('/balance', getBalance);
router.get('/summary', getSummary);
router.get('/distributor-bonus', authorize('distributor'), getDistributorBonus);
router.post('/credit-distributor', authorize('agent'), creditDistributor);

module.exports = router;
