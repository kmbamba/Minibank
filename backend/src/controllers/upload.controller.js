const User = require('../models/User.model');
const path = require('path');
const fs = require('fs');

// @desc    Upload profile photo
// @route   POST /api/users/upload-photo
// @access  Private
exports.uploadPhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file'
      });
    }

    const user = await User.findById(req.user._id);

    // Delete old photo if exists
    if (user.profilePhoto) {
      const oldPhotoPath = path.join(__dirname, '../../uploads/profiles', user.profilePhoto);
      if (fs.existsSync(oldPhotoPath)) {
        fs.unlinkSync(oldPhotoPath);
      }
    }

    // Update user with new photo
    user.profilePhoto = req.file.filename;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Photo uploaded successfully',
      filename: req.file.filename,
      url: `/api/users/photo/${req.file.filename}`
    });
  } catch (error) {
    // Delete uploaded file if error occurs
    if (req.file) {
      const filePath = path.join(__dirname, '../../uploads/profiles', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    next(error);
  }
};

// @desc    Get profile photo
// @route   GET /api/users/photo/:filename
// @access  Public
exports.getPhoto = (req, res, next) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(__dirname, '../../uploads/profiles', filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'Photo not found'
      });
    }

    res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete profile photo
// @route   DELETE /api/users/photo
// @access  Private
exports.deletePhoto = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user.profilePhoto) {
      return res.status(400).json({
        success: false,
        message: 'No profile photo to delete'
      });
    }

    // Delete photo file
    const filePath = path.join(__dirname, '../../uploads/profiles', user.profilePhoto);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Update user
    user.profilePhoto = null;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Photo deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
