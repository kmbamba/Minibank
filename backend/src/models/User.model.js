const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    trim: true,
    match: [/^\d{9,15}$/, 'Please provide a valid phone number']
  },
  email: {
    type: String,
    unique: true,
    sparse: true, // Permet les valeurs null/undefined mais garantit l'unicité si présent
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  dateOfBirth: {
    type: Date,
    required: [true, 'Date of birth is required']
  },
  address: {
    type: String,
    required: [true, 'Address is required']
  },
  identityCardNumber: {
    type: String,
    required: [true, 'Identity card number is required'],
    unique: true,
    trim: true
  },
  accountNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['client', 'distributor', 'agent'],
    default: 'client'
  },
  balance: {
    type: Number,
    default: 0,
    min: [0, 'Balance cannot be negative']
  },
  bonusBalance: {
    type: Number,
    default: 0,
    min: [0, 'Bonus balance cannot be negative']
  },
  isBlocked: {
    type: Boolean,
    default: false
  },
  profilePhoto: {
    type: String,
    default: null
  },
  isFirstLogin: {
    type: Boolean,
    default: true // Force le changement de mot de passe à la première connexion
  },
  twoFactorEnabled: {
    type: Boolean,
    default: false
  },
  twoFactorSecret: {
    type: String,
    select: false // Ne pas inclure par défaut dans les requêtes
  },
  twoFactorBackupCodes: {
    type: [String],
    select: false
  }
}, {
  timestamps: true
});

// Round balances before saving to ensure integers only
userSchema.pre('save', function(next) {
  // Arrondir les soldes pour garantir des entiers
  if (this.isModified('balance')) {
    this.balance = Math.round(this.balance);
  }
  if (this.isModified('bonusBalance')) {
    this.bonusBalance = Math.round(this.bonusBalance);
  }
  next();
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON response
userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
