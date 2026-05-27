const User = require('../models/User.model');
const path = require('path');
const fs = require('fs');
const notificationHelper = require('../utils/notificationHelper');

// Generate unique account number
const generateAccountNumber = () => {
  const prefix = 'MB';
  const randomNumber = Math.floor(10000000 + Math.random() * 90000000);
  return `${prefix}${randomNumber}`;
};

// @desc    Create new user
// @route   POST /api/users
// @access  Private (Agent only)
exports.createUser = async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      phoneNumber,
      email,
      dateOfBirth,
      address,
      identityCardNumber,
      role
    } = req.body;

    // Vérifier si l'email existe déjà (si fourni)
    if (email) {
      const existingEmail = await User.findOne({ email });
      if (existingEmail) {
        return res.status(400).json({
          success: false,
          message: 'Cet email est déjà utilisé par un autre utilisateur'
        });
      }
    }

    // Mot de passe par défaut = numéro de téléphone
    const defaultPassword = phoneNumber;

    // Generate unique account number
    let accountNumber;
    let isUnique = false;
    
    while (!isUnique) {
      accountNumber = generateAccountNumber();
      const existing = await User.findOne({ accountNumber });
      if (!existing) isUnique = true;
    }

    // Create user
    const user = await User.create({
      firstName,
      lastName,
      phoneNumber,
      email,
      password: defaultPassword,
      dateOfBirth,
      address,
      identityCardNumber,
      accountNumber,
      role: role || 'client',
      isFirstLogin: true // Nouveau champ pour forcer le changement de mot de passe
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user,
      credentials: {
        phoneNumber,
        password: defaultPassword,
        accountNumber
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Agent only)
exports.getUsers = async (req, res, next) => {
  try {
    const { role, isBlocked, search, page = 1, limit = 10 } = req.query;

    const query = {};

    if (role) query.role = role;
    if (isBlocked !== undefined) query.isBlocked = isBlocked === 'true';
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
        { accountNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      users,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user by ID or account number
// @route   GET /api/users/:id
// @access  Private (Agent only)
exports.getUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    let user;
    
    // Check if id is ObjectId or account number
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      user = await User.findById(id);
    } else {
      user = await User.findOne({ accountNumber: id });
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private (Agent only)
exports.updateUser = async (req, res, next) => {
  try {
    const { email } = req.body;

    // Récupérer l'utilisateur à modifier
    const userToUpdate = await User.findById(req.params.id);

    if (!userToUpdate) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // ✨ PROTECTION: Un agent ne peut pas modifier un autre agent
    if (userToUpdate.role === 'agent' && userToUpdate._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez pas modifier un autre agent'
      });
    }

    // Vérifier si l'email existe déjà (si fourni et modifié)
    if (email) {
      const existingEmail = await User.findOne({ 
        email, 
        _id: { $ne: req.params.id } // Exclure l'utilisateur actuel
      });
      if (existingEmail) {
        return res.status(400).json({
          success: false,
          message: 'Cet email est déjà utilisé par un autre utilisateur'
        });
      }
    }

    const fieldsToUpdate = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      email: req.body.email,
      address: req.body.address,
      dateOfBirth: req.body.dateOfBirth
    };

    // Remove undefined fields
    Object.keys(fieldsToUpdate).forEach(key => 
      fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
    );

    const user = await User.findByIdAndUpdate(
      req.params.id,
      fieldsToUpdate,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Block/Unblock user
// @route   PUT /api/users/:id/block
// @access  Private (Agent only)
exports.blockUser = async (req, res, next) => {
  try {
    const { isBlocked, reason } = req.body;

    // Récupérer l'utilisateur à bloquer
    const userToBlock = await User.findById(req.params.id);

    if (!userToBlock) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // ✨ PROTECTION: Un agent ne peut pas bloquer un autre agent
    if (userToBlock.role === 'agent') {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez pas bloquer un agent'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked },
      { new: true }
    );

    // Envoyer la notification
    if (isBlocked) {
      await notificationHelper.notifyAccountBlocked(user._id, 'Bloqué par un agent');
    } else {
      await notificationHelper.notifyAccountUnblocked(user._id);
    }

    res.status(200).json({
      success: true,
      message: `User ${isBlocked ? 'blocked' : 'unblocked'} successfully`,
      user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Agent only)
exports.deleteUser = async (req, res, next) => {
  try {
    const Transaction = require('../models/Transaction.model');
    
    console.log('🗑️ Tentative de suppression de l\'utilisateur:', req.params.id);
    
    const user = await User.findById(req.params.id);

    if (!user) {
      console.log('❌ Utilisateur non trouvé:', req.params.id);
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    console.log('✅ Utilisateur trouvé:', user.firstName, user.lastName);

    // ✨ PROTECTION: Un agent ne peut pas supprimer un autre agent
    if (user.role === 'agent') {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez pas supprimer un agent'
      });
    }

    // Vérifier si l'utilisateur a des transactions
    const transactionCount = await Transaction.countDocuments({
      $or: [
        { senderAccount: req.params.id },
        { receiverAccount: req.params.id },
        { distributorAccount: req.params.id }
      ]
    });

    console.log('📊 Nombre de transactions:', transactionCount);

    if (transactionCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer cet utilisateur. Il a ${transactionCount} transaction(s) associée(s). Veuillez d'abord bloquer le compte.`
      });
    }

    // Supprimer la photo de profil si elle existe
    if (user.profilePhoto) {
      const photoPath = path.join(__dirname, '../../uploads/profiles', user.profilePhoto);
      if (fs.existsSync(photoPath)) {
        fs.unlinkSync(photoPath);
        console.log('🖼️ Photo de profil supprimée');
      }
    }

    // Supprimer l'utilisateur
    await User.findByIdAndDelete(req.params.id);
    console.log('✅ Utilisateur supprimé avec succès');

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('❌ Erreur lors de la suppression:', error);
    next(error);
  }
};

// @desc    Upload profile photo
// @route   POST /api/users/upload-photo
// @access  Private
exports.uploadProfilePhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file'
      });
    }

    const userId = req.user.id;

    // Get user to check for old photo
    const user = await User.findById(userId);
    
    if (!user) {
      // Delete uploaded file if user not found
      fs.unlinkSync(req.file.path);
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Delete old profile photo if exists
    if (user.profilePhoto) {
      const oldPhotoPath = path.join(__dirname, '../../uploads/profiles', user.profilePhoto);
      if (fs.existsSync(oldPhotoPath)) {
        fs.unlinkSync(oldPhotoPath);
      }
    }

    // Update user with new photo filename
    user.profilePhoto = req.file.filename;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile photo uploaded successfully',
      filename: req.file.filename,
      user
    });
  } catch (error) {
    // Delete uploaded file on error
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
};

// @desc    Get profile photo
// @route   GET /api/users/photo/:filename
// @access  Public
exports.getProfilePhoto = async (req, res, next) => {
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
// @route   DELETE /api/users/upload-photo
// @access  Private
exports.deleteProfilePhoto = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.profilePhoto) {
      return res.status(400).json({
        success: false,
        message: 'No profile photo to delete'
      });
    }

    // Delete photo file
    const photoPath = path.join(__dirname, '../../uploads/profiles', user.profilePhoto);
    if (fs.existsSync(photoPath)) {
      fs.unlinkSync(photoPath);
    }

    // Update user
    user.profilePhoto = null;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile photo deleted successfully',
      user
    });
  } catch (error) {
    next(error);
  }
};
