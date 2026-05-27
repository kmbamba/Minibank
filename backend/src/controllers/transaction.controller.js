const Transaction = require('../models/Transaction.model');
const User = require('../models/User.model');
const { sendNotificationToUser } = require('../services/socket.service');
const notificationHelper = require('../utils/notificationHelper');

// Generate unique transaction ID
const generateTransactionId = () => {
  const prefix = 'TXN';
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${timestamp}${random}`;
};

// @desc    Deposit money (Distributor only)
// @route   POST /api/transactions/deposit
// @access  Private (Distributor)
exports.deposit = async (req, res, next) => {
  try {
    const { accountNumber, amount } = req.body;
    const distributor = req.user;

    // Validate amount - convertir en entier
    const depositAmount = parseInt(amount);
    if (depositAmount <= 0 || isNaN(depositAmount)) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0'
      });
    }

    // Find receiver
    const receiver = await User.findOne({ accountNumber });
    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    // Check if account is blocked
    if (receiver.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'This account is blocked'
      });
    }

    // Check distributor balance
    if (distributor.balance < depositAmount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance'
      });
    }

    // Calculate bonus (1%) - arrondi à l'entier
    const bonus = Math.floor(depositAmount * 0.01);

    // Update balances - opérations simples avec entiers, arrondir pour garantir des entiers
    distributor.balance = Math.round(distributor.balance - depositAmount);
    distributor.bonusBalance = Math.round(distributor.bonusBalance + bonus);
    receiver.balance = Math.round(receiver.balance + depositAmount);

    await distributor.save();
    await receiver.save();

    // Create transaction
    const transaction = await Transaction.create({
      transactionId: generateTransactionId(),
      type: 'deposit',
      amount: depositAmount,
      receiverAccount: receiver._id,
      distributorAccount: distributor._id,
      distributorBonus: bonus,
      status: 'completed'
    });

    // Envoyer les notifications
    await notificationHelper.notifyDeposit(receiver, distributor, depositAmount, bonus);

    res.status(201).json({
      success: true,
      message: 'Deposit successful',
      transaction,
      newBalance: receiver.balance,
      distributorBonus: bonus
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Withdraw money (Distributor only)
// @route   POST /api/transactions/withdrawal
// @access  Private (Distributor)
exports.withdrawal = async (req, res, next) => {
  try {
    const { accountNumber, amount } = req.body;
    const distributor = req.user;

    // Validate amount - convertir en entier
    const withdrawalAmount = parseInt(amount);
    if (withdrawalAmount <= 0 || isNaN(withdrawalAmount)) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0'
      });
    }

    // Find client
    const client = await User.findOne({ accountNumber });
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    // Check if account is blocked
    if (client.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'This account is blocked'
      });
    }

    // Check client balance
    if (client.balance < withdrawalAmount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance'
      });
    }

    // Calculate bonus (1%) - arrondi à l'entier
    const bonus = Math.floor(withdrawalAmount * 0.01);

    // Update balances - opérations simples avec entiers, arrondir pour garantir des entiers
    client.balance = Math.round(client.balance - withdrawalAmount);
    distributor.balance = Math.round(distributor.balance + withdrawalAmount);
    distributor.bonusBalance = Math.round(distributor.bonusBalance + bonus);

    await client.save();
    await distributor.save();

    // Create transaction
    const transaction = await Transaction.create({
      transactionId: generateTransactionId(),
      type: 'withdrawal',
      amount: withdrawalAmount,
      receiverAccount: client._id,
      distributorAccount: distributor._id,
      distributorBonus: bonus,
      status: 'completed'
    });

    // Envoyer les notifications
    await notificationHelper.notifyWithdrawal(client, distributor, withdrawalAmount, 0, bonus);

    res.status(201).json({
      success: true,
      message: 'Withdrawal successful',
      transaction,
      newBalance: client.balance,
      distributorBonus: bonus
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Transfer money (Client only)
// @route   POST /api/transactions/transfer
// @access  Private (Client)
exports.transfer = async (req, res, next) => {
  try {
    const { receiverAccountNumber, amount, description, senderPaysFees = true } = req.body;
    const sender = req.user;

    // Validate amount - convertir en entier
    const transferAmount = parseInt(amount);
    if (transferAmount <= 0 || isNaN(transferAmount)) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0'
      });
    }

    // Find receiver
    const receiver = await User.findOne({ accountNumber: receiverAccountNumber });
    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Receiver account not found'
      });
    }

    // Check if receiver account is blocked
    if (receiver.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Receiver account is blocked'
      });
    }

    // Cannot transfer to self
    if (sender._id.toString() === receiver._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot transfer to your own account'
      });
    }

    // Calculate fee (2%) - arrondi à l'entier
    const fee = Math.floor(transferAmount * 0.02);
    
    let senderDebit, receiverCredit;
    
    if (senderPaysFees) {
      // Option 1: L'expéditeur paie les frais
      // Expéditeur paie: montant + frais
      // Destinataire reçoit: montant complet
      senderDebit = transferAmount + fee;
      receiverCredit = transferAmount;
    } else {
      // Option 2: Le destinataire paie les frais
      // Expéditeur paie: montant seulement
      // Destinataire reçoit: montant - frais
      senderDebit = transferAmount;
      receiverCredit = transferAmount - fee;
    }

    // Check sender balance
    if (sender.balance < senderDebit) {
      return res.status(400).json({
        success: false,
        message: `Insufficient balance. Required: ${senderDebit} FCFA`
      });
    }

    // Update balances - opérations simples avec entiers, arrondir pour garantir des entiers
    sender.balance = Math.round(sender.balance - senderDebit);
    receiver.balance = Math.round(receiver.balance + receiverCredit);

    await sender.save();
    await receiver.save();

    // Create transaction
    const transaction = await Transaction.create({
      transactionId: generateTransactionId(),
      type: 'transfer',
      amount: transferAmount,
      fee,
      senderPaysFees,
      senderAccount: sender._id,
      receiverAccount: receiver._id,
      description,
      status: 'completed'
    });

    // Envoyer les notifications
    await notificationHelper.notifyTransfer(sender, receiver, transferAmount, fee);

    res.status(201).json({
      success: true,
      message: 'Transfer successful',
      transaction,
      newBalance: sender.balance,
      fee,
      senderPaysFees,
      amountDebited: senderDebit,
      amountCredited: receiverCredit
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all transactions
// @route   GET /api/transactions
// @access  Private
exports.getTransactions = async (req, res, next) => {
  try {
    const { type, status, page = 1, limit = 20, startDate, endDate } = req.query;
    const userId = req.user._id;
    const userRole = req.user.role;

    let query = {};

    // Si l'utilisateur est un agent, il peut voir toutes les transactions
    if (userRole === 'agent') {
      // Pas de filtre sur les comptes - l'agent voit tout
      query = {};
    } else {
      // Pour les autres rôles, filtrer par leurs transactions
      query = {
        $or: [
          { senderAccount: userId },
          { receiverAccount: userId },
          { distributorAccount: userId }
        ]
      };
    }

    if (type) query.type = type;
    if (status) query.status = status;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(query)
      .populate('senderAccount', 'firstName lastName accountNumber')
      .populate('receiverAccount', 'firstName lastName accountNumber')
      .populate('distributorAccount', 'firstName lastName accountNumber')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Transaction.countDocuments(query);

    res.status(200).json({
      success: true,
      transactions,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get transaction by ID
// @route   GET /api/transactions/:id
// @access  Private
exports.getTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('senderAccount', 'firstName lastName accountNumber')
      .populate('receiverAccount', 'firstName lastName accountNumber')
      .populate('distributorAccount', 'firstName lastName accountNumber');

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.status(200).json({
      success: true,
      transaction
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel transaction
// @route   PUT /api/transactions/:id/cancel
// @access  Private (Agent/Distributor)
exports.cancelTransaction = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const transaction = await Transaction.findById(req.params.id)
      .populate('senderAccount')
      .populate('receiverAccount')
      .populate('distributorAccount');

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    if (transaction.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Transaction already cancelled'
      });
    }

    if (transaction.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Only completed transactions can be cancelled'
      });
    }

    // Vérifier les permissions
    const user = req.user;
    const isAgent = user.role === 'agent';
    const isDistributor = user.role === 'distributor' && 
                          transaction.distributorAccount && 
                          transaction.distributorAccount._id.toString() === user._id.toString();

    if (!isAgent && !isDistributor) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to cancel this transaction'
      });
    }

    // ✨ VÉRIFICATION DES SOLDES AVANT ANNULATION (comme Wave)
    // Vérifier que les comptes ont suffisamment de fonds pour reverser la transaction
    switch (transaction.type) {
      case 'deposit':
        // Le client doit avoir au moins le montant du dépôt
        if (transaction.receiverAccount && transaction.receiverAccount.balance < transaction.amount) {
          return res.status(400).json({
            success: false,
            message: `Annulation impossible. Le client a déjà utilisé une partie de l'argent. Solde actuel: ${transaction.receiverAccount.balance} FCFA, Montant à reverser: ${transaction.amount} FCFA`
          });
        }
        // Le distributeur doit avoir au moins le bonus à débiter
        if (transaction.distributorAccount && transaction.distributorAccount.bonusBalance < transaction.distributorBonus) {
          return res.status(400).json({
            success: false,
            message: `Annulation impossible. Le distributeur a déjà utilisé son bonus. Bonus actuel: ${transaction.distributorAccount.bonusBalance} FCFA, Bonus à débiter: ${transaction.distributorBonus} FCFA`
          });
        }
        break;

      case 'withdrawal':
        // Le distributeur doit avoir au moins le montant du retrait
        if (transaction.distributorAccount && transaction.distributorAccount.balance < transaction.amount) {
          return res.status(400).json({
            success: false,
            message: `Annulation impossible. Le distributeur a déjà utilisé l'argent. Solde actuel: ${transaction.distributorAccount.balance} FCFA, Montant à reverser: ${transaction.amount} FCFA`
          });
        }
        // Le distributeur doit avoir au moins le bonus à débiter
        if (transaction.distributorAccount && transaction.distributorAccount.bonusBalance < transaction.distributorBonus) {
          return res.status(400).json({
            success: false,
            message: `Annulation impossible. Le distributeur a déjà utilisé son bonus. Bonus actuel: ${transaction.distributorAccount.bonusBalance} FCFA, Bonus à débiter: ${transaction.distributorBonus} FCFA`
          });
        }
        break;

      case 'transfer':
        // Le destinataire doit avoir au moins le montant reçu
        const amountReceivedByReceiver = transaction.senderPaysFees 
          ? transaction.amount 
          : transaction.amount - transaction.fee;
        
        if (transaction.receiverAccount && transaction.receiverAccount.balance < amountReceivedByReceiver) {
          return res.status(400).json({
            success: false,
            message: `Annulation impossible. Le destinataire a déjà utilisé l'argent. Solde actuel: ${transaction.receiverAccount.balance} FCFA, Montant à reverser: ${amountReceivedByReceiver} FCFA`
          });
        }
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Unknown transaction type'
        });
    }

    // Reverser la transaction selon le type
    switch (transaction.type) {
      case 'deposit':
        // Reverser: Distributeur récupère l'argent, Client perd l'argent
        if (transaction.distributorAccount) {
          transaction.distributorAccount.balance = Math.round(
            transaction.distributorAccount.balance + transaction.amount
          );
          // Débiter le bonus
          transaction.distributorAccount.bonusBalance = Math.round(
            transaction.distributorAccount.bonusBalance - transaction.distributorBonus
          );
          await transaction.distributorAccount.save();
        }
        
        if (transaction.receiverAccount) {
          transaction.receiverAccount.balance = Math.round(
            transaction.receiverAccount.balance - transaction.amount
          );
          await transaction.receiverAccount.save();
        }
        break;

      case 'withdrawal':
        // Reverser: Client récupère l'argent, Distributeur perd l'argent
        if (transaction.receiverAccount) {
          transaction.receiverAccount.balance = Math.round(
            transaction.receiverAccount.balance + transaction.amount
          );
          await transaction.receiverAccount.save();
        }
        
        if (transaction.distributorAccount) {
          transaction.distributorAccount.balance = Math.round(
            transaction.distributorAccount.balance - transaction.amount
          );
          // Débiter le bonus
          transaction.distributorAccount.bonusBalance = Math.round(
            transaction.distributorAccount.bonusBalance - transaction.distributorBonus
          );
          await transaction.distributorAccount.save();
        }
        break;

      case 'transfer':
        // Reverser: Expéditeur récupère l'argent + frais, Destinataire perd l'argent
        if (transaction.senderAccount) {
          const amountToReturn = transaction.senderPaysFees 
            ? transaction.amount + transaction.fee 
            : transaction.amount;
          
          transaction.senderAccount.balance = Math.round(
            transaction.senderAccount.balance + amountToReturn
          );
          await transaction.senderAccount.save();
        }
        
        if (transaction.receiverAccount) {
          const amountToDeduct = transaction.senderPaysFees 
            ? transaction.amount 
            : transaction.amount - transaction.fee;
          
          transaction.receiverAccount.balance = Math.round(
            transaction.receiverAccount.balance - amountToDeduct
          );
          await transaction.receiverAccount.save();
        }
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Unknown transaction type'
        });
    }

    // Mettre à jour la transaction
    transaction.status = 'cancelled';
    transaction.cancelledBy = user._id;
    transaction.cancelledAt = new Date();
    transaction.cancelReason = reason;

    await transaction.save();

    // Envoyer les notifications d'annulation
    if (transaction.senderAccount) {
      await notificationHelper.notifyTransactionCancelled(transaction.senderAccount._id, transaction, reason);
    }
    if (transaction.receiverAccount && transaction.receiverAccount._id.toString() !== transaction.senderAccount?._id.toString()) {
      await notificationHelper.notifyTransactionCancelled(transaction.receiverAccount._id, transaction, reason);
    }

    res.status(200).json({
      success: true,
      message: 'Transaction cancelled successfully',
      transaction
    });
  } catch (error) {
    console.error('Erreur lors de l\'annulation:', error);
    next(error);
  }
};

// @desc    Get transaction statistics
// @route   GET /api/transactions/stats
// @access  Private
exports.getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const stats = await Transaction.aggregate([
      {
        $match: {
          $or: [
            { senderAccount: userId },
            { receiverAccount: userId },
            { distributorAccount: userId }
          ],
          status: 'completed'
        }
      },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    const formattedStats = {
      totalTransactions: stats.reduce((acc, curr) => acc + curr.count, 0),
      totalAmount: stats.reduce((acc, curr) => acc + curr.totalAmount, 0),
      totalDeposits: stats.find(s => s._id === 'deposit')?.count || 0,
      totalWithdrawals: stats.find(s => s._id === 'withdrawal')?.count || 0,
      totalTransfers: stats.find(s => s._id === 'transfer')?.count || 0
    };

    res.status(200).json({
      success: true,
      ...formattedStats
    });
  } catch (error) {
    next(error);
  }
};
