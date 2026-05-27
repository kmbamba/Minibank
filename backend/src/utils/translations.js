// Système de traduction pour les messages backend
const translations = {
  fr: {
    // Auth
    'auth.provideCredentials': 'Veuillez fournir le numéro de téléphone et le mot de passe',
    'auth.invalidCredentials': 'Identifiants invalides',
    'auth.accountBlocked': 'Votre compte a été bloqué. Veuillez contacter le support.',
    'auth.loginSuccessful': 'Connexion réussie',
    'auth.providePasswords': 'Veuillez fournir le mot de passe actuel et le nouveau mot de passe',
    'auth.incorrectPassword': 'Le mot de passe actuel est incorrect',
    'auth.passwordUpdated': 'Mot de passe mis à jour avec succès',
    'auth.userNotFound': 'Utilisateur non trouvé',
    'auth.notAuthorized': 'Non autorisé à accéder à cette route',
    'auth.invalidToken': 'Jeton invalide',
    'auth.accountBlocked': 'Votre compte a été bloqué',
    'auth.roleNotAuthorized': 'Le rôle utilisateur n\'est pas autorisé à accéder à cette route',
    
    // User
    'user.emailExists': 'Cet email est déjà utilisé par un autre utilisateur',
    'user.createdSuccessfully': 'Utilisateur créé avec succès',
    'user.notFound': 'Utilisateur non trouvé',
    'user.cannotModifyAgent': 'Vous ne pouvez pas modifier un autre agent',
    'user.updatedSuccessfully': 'Utilisateur mis à jour avec succès',
    'user.cannotBlockAgent': 'Vous ne pouvez pas bloquer un agent',
    'user.blockedSuccessfully': 'Utilisateur bloqué avec succès',
    'user.unblockedSuccessfully': 'Utilisateur débloqué avec succès',
    'user.cannotDeleteAgent': 'Vous ne pouvez pas supprimer un agent',
    'user.hasTransactions': 'Impossible de supprimer cet utilisateur. Il a {count} transaction(s) associée(s). Veuillez d\'abord bloquer le compte.',
    'user.deletedSuccessfully': 'Utilisateur supprimé avec succès',
    'user.uploadFile': 'Veuillez télécharger un fichier',
    'user.photoUploaded': 'Photo de profil téléchargée avec succès',
    'user.photoNotFound': 'Photo non trouvée',
    'user.noPhotoToDelete': 'Aucune photo de profil à supprimer',
    'user.photoDeleted': 'Photo de profil supprimée avec succès',
    
    // Transaction
    'transaction.amountPositive': 'Le montant doit être supérieur à 0',
    'transaction.accountNotFound': 'Compte introuvable',
    'transaction.accountBlocked': 'Ce compte est bloqué',
    'transaction.insufficientBalance': 'Solde insuffisant',
    'transaction.depositSuccessful': 'Dépôt effectué avec succès',
    'transaction.withdrawalSuccessful': 'Retrait effectué avec succès',
    'transaction.receiverNotFound': 'Compte destinataire introuvable',
    'transaction.receiverBlocked': 'Le compte destinataire est bloqué',
    'transaction.cannotTransferToSelf': 'Impossible de transférer vers votre propre compte',
    'transaction.insufficientBalanceRequired': 'Solde insuffisant. Requis: {amount} FCFA',
    'transaction.transferSuccessful': 'Transfert effectué avec succès',
    'transaction.notFound': 'Transaction introuvable',
    'transaction.alreadyCancelled': 'Transaction déjà annulée',
    'transaction.onlyCompletedCancel': 'Seules les transactions complétées peuvent être annulées',
    'transaction.noPermissionCancel': 'Vous n\'avez pas la permission d\'annuler cette transaction',
    'transaction.cancelImpossibleClientUsed': 'Annulation impossible. Le client a déjà utilisé une partie de l\'argent. Solde actuel: {current} FCFA, Montant à reverser: {required} FCFA',
    'transaction.cancelImpossibleBonusUsed': 'Annulation impossible. Le distributeur a déjà utilisé son bonus. Bonus actuel: {current} FCFA, Bonus à débiter: {required} FCFA',
    'transaction.cancelImpossibleDistributorUsed': 'Annulation impossible. Le distributeur a déjà utilisé l\'argent. Solde actuel: {current} FCFA, Montant à reverser: {required} FCFA',
    'transaction.cancelImpossibleReceiverUsed': 'Annulation impossible. Le destinataire a déjà utilisé l\'argent. Solde actuel: {current} FCFA, Montant à reverser: {required} FCFA',
    'transaction.unknownType': 'Type de transaction inconnu',
    'transaction.cancelledSuccessfully': 'Transaction annulée avec succès',
  },
  en: {
    // Auth
    'auth.provideCredentials': 'Please provide phone number and password',
    'auth.invalidCredentials': 'Invalid credentials',
    'auth.accountBlocked': 'Your account has been blocked. Please contact support.',
    'auth.loginSuccessful': 'Login successful',
    'auth.providePasswords': 'Please provide current and new password',
    'auth.incorrectPassword': 'Current password is incorrect',
    'auth.passwordUpdated': 'Password updated successfully',
    'auth.userNotFound': 'User not found',
    'auth.notAuthorized': 'Not authorized to access this route',
    'auth.invalidToken': 'Invalid token',
    'auth.accountBlocked': 'Your account has been blocked',
    'auth.roleNotAuthorized': 'User role is not authorized to access this route',
    
    // User
    'user.emailExists': 'This email is already used by another user',
    'user.createdSuccessfully': 'User created successfully',
    'user.notFound': 'User not found',
    'user.cannotModifyAgent': 'You cannot modify another agent',
    'user.updatedSuccessfully': 'User updated successfully',
    'user.cannotBlockAgent': 'You cannot block an agent',
    'user.blockedSuccessfully': 'User blocked successfully',
    'user.unblockedSuccessfully': 'User unblocked successfully',
    'user.cannotDeleteAgent': 'You cannot delete an agent',
    'user.hasTransactions': 'Cannot delete this user. They have {count} associated transaction(s). Please block the account first.',
    'user.deletedSuccessfully': 'User deleted successfully',
    'user.uploadFile': 'Please upload a file',
    'user.photoUploaded': 'Profile photo uploaded successfully',
    'user.photoNotFound': 'Photo not found',
    'user.noPhotoToDelete': 'No profile photo to delete',
    'user.photoDeleted': 'Profile photo deleted successfully',
    
    // Transaction
    'transaction.amountPositive': 'Amount must be greater than 0',
    'transaction.accountNotFound': 'Account not found',
    'transaction.accountBlocked': 'This account is blocked',
    'transaction.insufficientBalance': 'Insufficient balance',
    'transaction.depositSuccessful': 'Deposit successful',
    'transaction.withdrawalSuccessful': 'Withdrawal successful',
    'transaction.receiverNotFound': 'Receiver account not found',
    'transaction.receiverBlocked': 'Receiver account is blocked',
    'transaction.cannotTransferToSelf': 'Cannot transfer to your own account',
    'transaction.insufficientBalanceRequired': 'Insufficient balance. Required: {amount} FCFA',
    'transaction.transferSuccessful': 'Transfer successful',
    'transaction.notFound': 'Transaction not found',
    'transaction.alreadyCancelled': 'Transaction already cancelled',
    'transaction.onlyCompletedCancel': 'Only completed transactions can be cancelled',
    'transaction.noPermissionCancel': 'You do not have permission to cancel this transaction',
    'transaction.cancelImpossibleClientUsed': 'Cancellation impossible. Client has already used part of the money. Current balance: {current} FCFA, Amount to reverse: {required} FCFA',
    'transaction.cancelImpossibleBonusUsed': 'Cancellation impossible. Distributor has already used their bonus. Current bonus: {current} FCFA, Bonus to debit: {required} FCFA',
    'transaction.cancelImpossibleDistributorUsed': 'Cancellation impossible. Distributor has already used the money. Current balance: {current} FCFA, Amount to reverse: {required} FCFA',
    'transaction.cancelImpossibleReceiverUsed': 'Cancellation impossible. Receiver has already used the money. Current balance: {current} FCFA, Amount to reverse: {required} FCFA',
    'transaction.unknownType': 'Unknown transaction type',
    'transaction.cancelledSuccessfully': 'Transaction cancelled successfully',
  }
}

// Fonction pour obtenir la traduction
const t = (key, lang = 'fr', params = {}) => {
  let message = translations[lang][key] || translations['fr'][key] || key
  
  // Remplacer les paramètres dans le message
  Object.keys(params).forEach(param => {
    message = message.replace(`{${param}}`, params[param])
  })
  
  return message
}

module.exports = { t, translations }
