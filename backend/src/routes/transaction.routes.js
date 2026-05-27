const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  deposit,
  withdrawal,
  transfer,
  getTransactions,
  getTransaction,
  cancelTransaction,
  getStats
} = require('../controllers/transaction.controller');

// All routes require authentication
router.use(protect);

// Transaction operations
router.post('/deposit', authorize('distributor'), deposit);
router.post('/withdrawal', authorize('distributor'), withdrawal);
router.post('/transfer', authorize('client'), transfer);

// Get transactions
router.get('/', getTransactions);
router.get('/stats', getStats);
router.get('/:id', getTransaction);

// Cancel transaction
router.put('/:id/cancel', authorize('agent', 'distributor'), cancelTransaction);

module.exports = router;
