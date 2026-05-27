const Transaction = require('../models/Transaction.model');
const User = require('../models/User.model');

// @desc    Get dashboard statistics
// @route   GET /api/stats/dashboard
// @access  Private (Agent only)
exports.getDashboardStats = async (req, res, next) => {
  try {
    // Total users by role
    const totalUsers = await User.countDocuments();
    const totalAgents = await User.countDocuments({ role: 'agent' });
    const totalDistributors = await User.countDocuments({ role: 'distributor' });
    const totalClients = await User.countDocuments({ role: 'client' });
    const blockedUsers = await User.countDocuments({ isBlocked: true });

    // Total transactions
    const totalTransactions = await Transaction.countDocuments();
    const totalDeposits = await Transaction.countDocuments({ type: 'deposit' });
    const totalWithdrawals = await Transaction.countDocuments({ type: 'withdrawal' });
    const totalTransfers = await Transaction.countDocuments({ type: 'transfer' });

    // Transaction amounts
    const depositAmount = await Transaction.aggregate([
      { $match: { type: 'deposit', status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const withdrawalAmount = await Transaction.aggregate([
      { $match: { type: 'withdrawal', status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const transferAmount = await Transaction.aggregate([
      { $match: { type: 'transfer', status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Total balance in system
    const totalBalance = await User.aggregate([
      { $group: { _id: null, total: { $sum: '$balance' } } }
    ]);

    // Total bonus distributed
    const totalBonus = await User.aggregate([
      { $group: { _id: null, total: { $sum: '$bonusBalance' } } }
    ]);

    // Recent transactions (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentTransactions = await Transaction.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    // Transactions by day (last 7 days)
    const transactionsByDay = await Transaction.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          amount: { $sum: '$amount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Transactions by type
    const transactionsByType = await Transaction.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          amount: { $sum: '$amount' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        users: {
          total: totalUsers,
          agents: totalAgents,
          distributors: totalDistributors,
          clients: totalClients,
          blocked: blockedUsers
        },
        transactions: {
          total: totalTransactions,
          deposits: totalDeposits,
          withdrawals: totalWithdrawals,
          transfers: totalTransfers,
          recent: recentTransactions
        },
        amounts: {
          deposits: depositAmount[0]?.total || 0,
          withdrawals: withdrawalAmount[0]?.total || 0,
          transfers: transferAmount[0]?.total || 0,
          totalBalance: totalBalance[0]?.total || 0,
          totalBonus: totalBonus[0]?.total || 0
        },
        charts: {
          transactionsByDay,
          transactionsByType
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get distributor statistics
// @route   GET /api/stats/distributor
// @access  Private (Distributor only)
exports.getDistributorStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Transactions made by this distributor
    const totalTransactions = await Transaction.countDocuments({
      distributorAccount: userId
    });

    const deposits = await Transaction.countDocuments({
      type: 'deposit',
      distributorAccount: userId
    });

    const withdrawals = await Transaction.countDocuments({
      type: 'withdrawal',
      distributorAccount: userId
    });

    // Total amounts
    const depositAmount = await Transaction.aggregate([
      { $match: { type: 'deposit', distributorAccount: userId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const withdrawalAmount = await Transaction.aggregate([
      { $match: { type: 'withdrawal', distributorAccount: userId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Bonus earned
    const user = await User.findById(userId);
    const totalBonus = user.bonusBalance;

    // Transactions by day (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const transactionsByDay = await Transaction.aggregate([
      {
        $match: {
          distributorAccount: userId,
          createdAt: { $gte: thirtyDaysAgo },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          amount: { $sum: '$amount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        transactions: {
          total: totalTransactions,
          deposits,
          withdrawals
        },
        amounts: {
          deposits: depositAmount[0]?.total || 0,
          withdrawals: withdrawalAmount[0]?.total || 0,
          bonus: totalBonus
        },
        charts: {
          transactionsByDay
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get client statistics
// @route   GET /api/stats/client
// @access  Private (Client only)
exports.getClientStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Transactions
    const totalTransactions = await Transaction.countDocuments({
      $or: [
        { senderAccount: userId },
        { receiverAccount: userId }
      ]
    });

    const sentTransfers = await Transaction.countDocuments({
      type: 'transfer',
      senderAccount: userId
    });

    const receivedTransfers = await Transaction.countDocuments({
      type: 'transfer',
      receiverAccount: userId
    });

    const deposits = await Transaction.countDocuments({
      type: 'deposit',
      receiverAccount: userId
    });

    const withdrawals = await Transaction.countDocuments({
      type: 'withdrawal',
      receiverAccount: userId
    });

    // Amounts
    const sentAmount = await Transaction.aggregate([
      { $match: { type: 'transfer', senderAccount: userId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const receivedAmount = await Transaction.aggregate([
      { $match: { type: 'transfer', receiverAccount: userId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const depositAmount = await Transaction.aggregate([
      { $match: { type: 'deposit', receiverAccount: userId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const withdrawalAmount = await Transaction.aggregate([
      { $match: { type: 'withdrawal', receiverAccount: userId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Transactions by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const transactionsByMonth = await Transaction.aggregate([
      {
        $match: {
          $or: [
            { senderAccount: userId },
            { receiverAccount: userId }
          ],
          createdAt: { $gte: sixMonthsAgo },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
          amount: { $sum: '$amount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        transactions: {
          total: totalTransactions,
          sentTransfers,
          receivedTransfers,
          deposits,
          withdrawals
        },
        amounts: {
          sent: sentAmount[0]?.total || 0,
          received: receivedAmount[0]?.total || 0,
          deposits: depositAmount[0]?.total || 0,
          withdrawals: withdrawalAmount[0]?.total || 0
        },
        charts: {
          transactionsByMonth
        }
      }
    });
  } catch (error) {
    next(error);
  }
};
