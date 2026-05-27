const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const upload = require('../config/multer.config');
const {
  uploadPhoto,
  getPhoto,
  deletePhoto
} = require('../controllers/upload.controller');

// Upload photo (protected)
router.post('/upload-photo', protect, upload.single('photo'), uploadPhoto);

// Get photo (public)
router.get('/photo/:filename', getPhoto);

// Delete photo (protected)
router.delete('/photo', protect, deletePhoto);

module.exports = router;
