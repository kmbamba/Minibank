const { sendNotificationToUser } = require('../services/socket.service')

// Notification de dépôt
exports.notifyDeposit = async (receiver, distributor, amount, bonus) => {
  // Notification pour le destinataire
  await sendNotificationToUser(receiver._id, {
    type: 'deposit_completed',
    title: '💰 Dépôt reçu',
    message: `Vous avez reçu un dépôt de ${amount.toLocaleString()} FCFA de ${distributor.firstName} ${distributor.lastName}`,
    data: {
      amount,
      distributorName: `${distributor.firstName} ${distributor.lastName}`,
      distributorPhone: distributor.phoneNumber
    }
  })

  // Notification pour le distributeur (bonus)
  if (bonus > 0) {
    await sendNotificationToUser(distributor._id, {
      type: 'bonus_received',
      title: '🎁 Bonus gagné',
      message: `Vous avez gagné un bonus de ${bonus.toLocaleString()} FCFA sur ce dépôt`,
      data: {
        amount,
        bonus,
        clientName: `${receiver.firstName} ${receiver.lastName}`
      }
    })
  }
}

// Notification de retrait
exports.notifyWithdrawal = async (client, distributor, amount, fee, bonus) => {
  // Notification pour le client
  await sendNotificationToUser(client._id, {
    type: 'withdrawal_completed',
    title: '💸 Retrait effectué',
    message: `Vous avez effectué un retrait de ${amount.toLocaleString()} FCFA${fee > 0 ? ` (frais: ${fee} FCFA)` : ''}`,
    data: {
      amount,
      fee,
      distributorName: `${distributor.firstName} ${distributor.lastName}`,
      distributorPhone: distributor.phoneNumber
    }
  })

  // Notification pour le distributeur (bonus)
  if (bonus > 0) {
    await sendNotificationToUser(distributor._id, {
      type: 'bonus_received',
      title: '🎁 Bonus gagné',
      message: `Vous avez gagné un bonus de ${bonus.toLocaleString()} FCFA sur ce retrait`,
      data: {
        amount,
        bonus,
        clientName: `${client.firstName} ${client.lastName}`
      }
    })
  }
}

// Notification de transfert
exports.notifyTransfer = async (sender, receiver, amount, fee) => {
  // Notification pour l'expéditeur
  await sendNotificationToUser(sender._id, {
    type: 'transaction_sent',
    title: '📤 Transfert envoyé',
    message: `Vous avez envoyé ${amount.toLocaleString()} FCFA à ${receiver.firstName} ${receiver.lastName}${fee > 0 ? ` (frais: ${fee} FCFA)` : ''}`,
    data: {
      amount,
      fee,
      receiverName: `${receiver.firstName} ${receiver.lastName}`,
      receiverPhone: receiver.phoneNumber
    }
  })

  // Notification pour le destinataire
  await sendNotificationToUser(receiver._id, {
    type: 'transaction_received',
    title: '📥 Transfert reçu',
    message: `Vous avez reçu ${amount.toLocaleString()} FCFA de ${sender.firstName} ${sender.lastName}`,
    data: {
      amount,
      senderName: `${sender.firstName} ${sender.lastName}`,
      senderPhone: sender.phoneNumber
    }
  })
}

// Notification d'annulation de transaction
exports.notifyTransactionCancelled = async (userId, transaction, reason) => {
  await sendNotificationToUser(userId, {
    type: 'transaction_cancelled',
    title: '❌ Transaction annulée',
    message: `Une transaction de ${transaction.amount.toLocaleString()} FCFA a été annulée. Raison: ${reason}`,
    data: {
      transactionId: transaction.transactionId,
      amount: transaction.amount,
      reason
    }
  })
}

// Notification de blocage de compte
exports.notifyAccountBlocked = async (userId, reason) => {
  await sendNotificationToUser(userId, {
    type: 'account_blocked',
    title: '🔒 Compte bloqué',
    message: `Votre compte a été bloqué${reason ? `. Raison: ${reason}` : ''}`,
    data: { reason }
  })
}

// Notification de déblocage de compte
exports.notifyAccountUnblocked = async (userId) => {
  await sendNotificationToUser(userId, {
    type: 'account_unblocked',
    title: '🔓 Compte débloqué',
    message: 'Votre compte a été débloqué. Vous pouvez à nouveau effectuer des transactions.',
    data: {}
  })
}

// Notification de changement de mot de passe
exports.notifyPasswordChanged = async (userId) => {
  await sendNotificationToUser(userId, {
    type: 'password_changed',
    title: '🔑 Mot de passe modifié',
    message: 'Votre mot de passe a été modifié avec succès.',
    data: {}
  })
}

// Notification de crédit distributeur
exports.notifyDistributorCredited = async (distributorId, amount, agentName) => {
  await sendNotificationToUser(distributorId, {
    type: 'distributor_credited',
    title: '💰 Compte crédité',
    message: `Votre compte a été crédité de ${amount.toLocaleString()} FCFA par ${agentName}`,
    data: {
      amount,
      agentName
    }
  })
}
