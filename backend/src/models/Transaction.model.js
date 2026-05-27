const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  type: {
    type: String,
    enum: ['deposit', 'withdrawal', 'transfer'],
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: [1, 'Amount must be at least 1']
  },
  fee: {
    type: Number,
    default: 0
  },
  senderPaysFees: {
    type: Boolean,
    default: true // Par défaut, l'expéditeur paie les frais
  },
  senderAccount: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  receiverAccount: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  distributorAccount: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  distributorBonus: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'cancelled', 'failed'],
    default: 'completed'
  },
  description: {
    type: String,
    maxlength: [200, 'Description cannot exceed 200 characters']
  },
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cancelledAt: {
    type: Date
  },
  cancelReason: {
    type: String
  }
}, {
  timestamps: true
});

// Index for faster queries
transactionSchema.index({ transactionId: 1 });
transactionSchema.index({ receiverAccount: 1, createdAt: -1 });
transactionSchema.index({ senderAccount: 1, createdAt: -1 });
transactionSchema.index({ distributorAccount: 1, createdAt: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
