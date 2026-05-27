const User = require('../models/User.model');
const Transaction = require('../models/Transaction.model');
const mongoose = require('mongoose');
const notificationHelper = require('../utils/notificationHelper');

// @desc    Get account balance
// @route   GET /api/accounts/balance
// @access  Private
exports.getBalance = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    res.status(200).json({
      success: true,
      balance: user.balance,
      bonusBalance: user.bonusBalance || 0,
      totalBalance: user.balance + (user.bonusBalance || 0)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Credit distributor account (Agent only)
// @route   POST /api/accounts/credit-distributor
// @access  Private (Agent)
exports.creditDistributor = async (req, res, next) => {
  try {
    const { accountNumber, amount } = req.body;

    const creditAmount = parseInt(amount);
    if (creditAmount <= 0 || isNaN(creditAmount)) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0'
      });
    }

    const distributor = await User.findOne({ accountNumber, role: 'distributor' });

    if (!distributor) {
      return res.status(404).json({
        success: false,
        message: 'Distributor not found'
      });
    }

    if (distributor.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'This account is blocked'
      });
    }

    // Mettre à jour le solde du distributeur
    distributor.balance = Math.round(distributor.balance + creditAmount);
    await distributor.save();

    // Créer une transaction pour l'historique
    const transactionId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
    
    const transaction = await Transaction.create({
      transactionId,
      type: 'deposit',
      amount: creditAmount,
      fee: 0,
      receiverAccount: distributor._id,
      distributorAccount: distributor._id,
      distributorBonus: 0,
      status: 'completed',
      description: `Crédit par agent ${req.user.firstName} ${req.user.lastName}`
    });

    // Envoyer la notification
    await notificationHelper.notifyDistributorCredited(
      distributor._id,
      creditAmount,
      `${req.user.firstName} ${req.user.lastName}`
    );

    res.status(200).json({
      success: true,
      message: 'Distributor credited successfully',
      newBalance: distributor.balance,
      transaction
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get account summary
// @route   GET /api/accounts/summary
// @access  Private
exports.getSummary = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    
    const transactions = await Transaction.find({
      $or: [
        { senderAccount: user._id },
        { receiverAccount: user._id },
        { distributorAccount: user._id }
      ],
      status: 'completed'
    })
    .sort({ createdAt: -1 })
    .limit(5);

    const stats = await Transaction.aggregate([
      {
        $match: {
          $or: [
            { senderAccount: user._id },
            { receiverAccount: user._id },
            { distributorAccount: user._id }
          ],
          status: 'completed'
        }
      },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);

    const summary = {
      balance: user.balance,
      bonusBalance: user.bonusBalance || 0,
      totalBalance: user.balance + (user.bonusBalance || 0),
      accountNumber: user.accountNumber,
      accountStatus: user.isBlocked ? 'Blocked' : 'Active',
      totalTransactions: stats.reduce((acc, curr) => acc + curr.count, 0),
      deposits: stats.find(s => s._id === 'deposit')?.count || 0,
      withdrawals: stats.find(s => s._id === 'withdrawal')?.count || 0,
      transfers: stats.find(s => s._id === 'transfer')?.count || 0,
      recentTransactions: transactions
    };

    res.status(200).json({
      success: true,
      summary
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get distributor bonus
// @route   GET /api/accounts/distributor-bonus
// @access  Private (Distributor)
exports.getDistributorBonus = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user.role !== 'distributor') {
      return res.status(403).json({
        success: false,
        message: 'Only distributors can access this route'
      });
    }

    const bonusTransactions = await Transaction.find({
      distributorAccount: user._id,
      status: 'completed'
    }).sort({ createdAt: -1 });

    const totalBonus = bonusTransactions.reduce((acc, curr) => acc + (curr.distributorBonus || 0), 0);

    res.status(200).json({
      success: true,
      bonusBalance: user.bonusBalance,
      totalEarned: totalBonus,
      transactions: bonusTransactions
    });
  } catch (error) {
    next(error);
  }
};
