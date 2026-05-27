const jwt = require('jsonwebtoken');
const QRCode = require('qrcode');
const User = require('../models/User.model');
const { logSecurityEvent } = require('../middleware/securityLog.middleware');
const notificationHelper = require('../utils/notificationHelper');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { phoneNumber, password } = req.body;

    // Validate input
    if (!phoneNumber || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide phone number or email and password'
      });
    }

    // Check for user by phone number OR email
    const user = await User.findOne({
      $or: [
        { phoneNumber: phoneNumber },
        { email: phoneNumber } // Le champ phoneNumber peut contenir un email
      ]
    }).select('+password');

    if (!user) {
      // Logger la tentative de connexion échouée
      await logSecurityEvent(null, 'failed_login', req, {
        success: false,
        failureReason: 'Utilisateur non trouvé',
        metadata: { phoneNumber }
      });
      
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if account is blocked (sauf pour les agents)
    if (user.isBlocked && user.role !== 'agent') {
      // Logger la tentative de connexion sur compte bloqué
      await logSecurityEvent(user._id, 'failed_login', req, {
        success: false,
        failureReason: 'Compte bloqué'
      });
      
      return res.status(403).json({
        success: false,
        message: 'Your account has been blocked. Please contact support.'
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      // Logger la tentative de connexion avec mauvais mot de passe
      await logSecurityEvent(user._id, 'failed_login', req, {
        success: false,
        failureReason: 'Mot de passe incorrect'
      });
      
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Create token
    const token = generateToken(user._id);

    // Logger la connexion réussie
    await logSecurityEvent(user._id, 'login', req, {
      success: true,
      metadata: { role: user.role }
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        email: user.email,
        accountNumber: user.accountNumber,
        role: user.role,
        balance: user.balance,
        bonusBalance: user.bonusBalance,
        isBlocked: user.isBlocked,
        isFirstLogin: user.isFirstLogin || false
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update password
// @route   PUT /api/auth/update-password
// @access  Private
exports.updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new password'
      });
    }

    const user = await User.findById(req.user.id).select('+password');

    // Check current password
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    user.isFirstLogin = false; // Marquer que ce n'est plus la première connexion
    await user.save();

    // Logger le changement de mot de passe
    await logSecurityEvent(user._id, 'password_change', req, {
      success: true
    });

    // Envoyer la notification
    await notificationHelper.notifyPasswordChanged(user._id);

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Password updated successfully',
      token
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate QR code for user account
// @route   GET /api/auth/qrcode
// @access  Private
exports.getQRCode = async (req, res, next) => {
  try {
    const qrCodeData = await QRCode.toDataURL(req.user.accountNumber);

    res.status(200).json({
      success: true,
      qrCode: qrCodeData,
      accountNumber: req.user.accountNumber
    });
  } catch (error) {
    next(error);
  }
};
