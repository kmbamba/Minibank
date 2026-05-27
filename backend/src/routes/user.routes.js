const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const upload = require('../config/multer.config');
const {
  createUser,
  getUsers,
  getUser,
  updateUser,
  blockUser,
  deleteUser,
  uploadProfilePhoto,
  getProfilePhoto,
  deleteProfilePhoto
} = require('../controllers/user.controller');

// Public route - get profile photo
router.get('/photo/:filename', getProfilePhoto);

// Protected routes - profile photo upload/delete
router.post('/upload-photo', protect, upload.single('photo'), uploadProfilePhoto);
router.delete('/upload-photo', protect, deleteProfilePhoto);

// All routes below require authentication and agent role
router.use(protect);
router.use(authorize('agent'));

router.route('/')
  .post(createUser)
  .get(getUsers);

router.route('/:id')
  .get(getUser)
  .put(updateUser)
  .delete(deleteUser);

router.put('/:id/block', blockUser);

module.exports = router;
