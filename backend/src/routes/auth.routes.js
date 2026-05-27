const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const {
  login,
  getMe,
  updatePassword,
  getQRCode
} = require('../controllers/auth.controller');

router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/update-password', protect, updatePassword);
router.get('/qrcode', protect, getQRCode);

module.exports = router;
