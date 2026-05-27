import jsPDF from 'jspdf'
import 'jspdf-autotable'
import * as XLSX from 'xlsx'

// Format de date
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Format de montant
const formatAmount = (amount) => {
  return `${amount.toLocaleString('fr-FR')} FCFA`
}

// ==================== EXPORT TRANSACTIONS ====================

export const exportTransactionsToPDF = (transactions, user) => {
  const doc = new jsPDF()
  
  // En-tête
  doc.setFontSize(20)
  doc.setTextColor(37, 99, 235) // Bleu
  doc.text('MiniBank', 14, 20)
  
  doc.setFontSize(16)
  doc.setTextColor(0, 0, 0)
  doc.text('Historique des Transactions', 14, 30)
  
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  doc.text(`Généré le ${formatDate(new Date())}`, 14, 37)
  doc.text(`Par ${user.firstName} ${user.lastName} (${user.role})`, 14, 42)
  
  // Ligne de séparation
  doc.setDrawColor(200, 200, 200)
  doc.line(14, 45, 196, 45)
  
  // Préparer les données
  const tableData = transactions.map(t => [
    t.transactionId || 'N/A',
    formatDate(t.createdAt),
    getTransactionType(t.type),
    getPartyInfo(t, user),
    formatAmount(t.amount),
    getStatusLabel(t.status)
  ])
  
  // Tableau
  doc.autoTable({
    startY: 50,
    head: [['ID', 'Date', 'Type', 'Partie', 'Montant', 'Statut']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 9,
      cellPadding: 3
    },
    columnStyles: {
      0: { cellWidth: 30 },
      1: { cellWidth: 35 },
      2: { cellWidth: 25 },
      3: { cellWidth: 40 },
      4: { cellWidth: 30 },
      5: { cellWidth: 25 }
    }
  })
  
  // Pied de page
  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(150, 150, 150)
    doc.text(
      `Page ${i} sur ${pageCount}`,
      doc.internal.pageSize.width / 2,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    )
  }
  
  // Télécharger
  doc.save(`transactions_${Date.now()}.pdf`)
}

export const exportTransactionsToExcel = (transactions, user) => {
  // Préparer les données
  const data = transactions.map(t => ({
    'ID Transaction': t.transactionId || 'N/A',
    'Date': formatDate(t.createdAt),
    'Type': getTransactionType(t.type),
    'Partie': getPartyInfo(t, user),
    'Montant (FCFA)': t.amount,
    'Frais (FCFA)': t.fee || 0,
    'Bonus (FCFA)': t.distributorBonus || 0,
    'Statut': getStatusLabel(t.status),
    'Description': t.description || ''
  }))
  
  // Créer le workbook
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Transactions')
  
  // Ajuster la largeur des colonnes
  const colWidths = [
    { wch: 15 }, // ID
    { wch: 20 }, // Date
    { wch: 12 }, // Type
    { wch: 25 }, // Partie
    { wch: 15 }, // Montant
    { wch: 12 }, // Frais
    { wch: 12 }, // Bonus
    { wch: 12 }, // Statut
    { wch: 30 }  // Description
  ]
  ws['!cols'] = colWidths
  
  // Télécharger
  XLSX.writeFile(wb, `transactions_${Date.now()}.xlsx`)
}

// ==================== EXPORT UTILISATEURS ====================

export const exportUsersToPDF = (users, currentUser) => {
  const doc = new jsPDF()
  
  // En-tête
  doc.setFontSize(20)
  doc.setTextColor(37, 99, 235)
  doc.text('MiniBank', 14, 20)
  
  doc.setFontSize(16)
  doc.setTextColor(0, 0, 0)
  doc.text('Liste des Utilisateurs', 14, 30)
  
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  doc.text(`Généré le ${formatDate(new Date())}`, 14, 37)
  doc.text(`Par ${currentUser.firstName} ${currentUser.lastName}`, 14, 42)
  
  doc.setDrawColor(200, 200, 200)
  doc.line(14, 45, 196, 45)
  
  // Préparer les données
  const tableData = users.map(u => [
    `${u.firstName} ${u.lastName}`,
    u.phoneNumber,
    u.email || 'N/A',
    getRoleLabel(u.role),
    formatAmount(u.balance || 0),
    u.isBlocked ? 'Bloqué' : 'Actif'
  ])
  
  // Tableau
  doc.autoTable({
    startY: 50,
    head: [['Nom', 'Téléphone', 'Email', 'Rôle', 'Solde', 'Statut']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 9,
      cellPadding: 3
    }
  })
  
  // Pied de page
  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(150, 150, 150)
    doc.text(
      `Page ${i} sur ${pageCount}`,
      doc.internal.pageSize.width / 2,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    )
  }
  
  doc.save(`utilisateurs_${Date.now()}.pdf`)
}

export const exportUsersToExcel = (users) => {
  const data = users.map(u => ({
    'Nom': `${u.firstName} ${u.lastName}`,
    'Téléphone': u.phoneNumber,
    'Email': u.email || 'N/A',
    'Numéro de Compte': u.accountNumber,
    'Rôle': getRoleLabel(u.role),
    'Solde (FCFA)': u.balance || 0,
    'Bonus (FCFA)': u.bonusBalance || 0,
    'Statut': u.isBlocked ? 'Bloqué' : 'Actif',
    'Date de Création': formatDate(u.createdAt)
  }))
  
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Utilisateurs')
  
  const colWidths = [
    { wch: 25 }, // Nom
    { wch: 15 }, // Téléphone
    { wch: 25 }, // Email
    { wch: 15 }, // Compte
    { wch: 15 }, // Rôle
    { wch: 15 }, // Solde
    { wch: 15 }, // Bonus
    { wch: 12 }, // Statut
    { wch: 20 }  // Date
  ]
  ws['!cols'] = colWidths
  
  XLSX.writeFile(wb, `utilisateurs_${Date.now()}.xlsx`)
}

// ==================== FONCTIONS UTILITAIRES ====================

const getTransactionType = (type) => {
  const types = {
    'deposit': 'Dépôt',
    'withdrawal': 'Retrait',
    'transfer': 'Transfert'
  }
  return types[type] || type
}

const getStatusLabel = (status) => {
  const statuses = {
    'completed': 'Complétée',
    'cancelled': 'Annulée',
    'pending': 'En attente',
    'failed': 'Échouée'
  }
  return statuses[status] || status
}

const getRoleLabel = (role) => {
  const roles = {
    'agent': 'Agent',
    'distributor': 'Distributeur',
    'client': 'Client'
  }
  return roles[role] || role
}

const getPartyInfo = (transaction, user) => {
  if (transaction.type === 'deposit' || transaction.type === 'withdrawal') {
    if (transaction.distributorAccount) {
      const dist = transaction.distributorAccount
      return `${dist.firstName} ${dist.lastName}`
    }
    if (transaction.receiverAccount) {
      const rec = transaction.receiverAccount
      return `${rec.firstName} ${rec.lastName}`
    }
  }
  
  if (transaction.type === 'transfer') {
    if (transaction.senderAccount && transaction.senderAccount._id === user._id) {
      // C'est moi l'expéditeur
      const rec = transaction.receiverAccount
      return `Vers: ${rec.firstName} ${rec.lastName}`
    } else {
      // C'est moi le destinataire
      const send = transaction.senderAccount
      return `De: ${send.firstName} ${send.lastName}`
    }
  }
  
  return 'N/A'
}

// ==================== EXPORT ANALYTICS ====================

export const exportAnalyticsToPDF = (kpis, chartData, periodLabel, user) => {
  const doc = new jsPDF()
  
  // En-tête
  doc.setFontSize(20)
  doc.setTextColor(37, 99, 235)
  doc.text('MiniBank', 14, 20)
  
  doc.setFontSize(16)
  doc.setTextColor(0, 0, 0)
  doc.text('Rapport Analytique', 14, 30)
  
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  doc.text(`Période: ${periodLabel}`, 14, 37)
  doc.text(`Généré le ${formatDate(new Date())}`, 14, 42)
  doc.text(`Par ${user.firstName} ${user.lastName} (${user.role})`, 14, 47)
  
  doc.setDrawColor(200, 200, 200)
  doc.line(14, 50, 196, 50)
  
  // Section KPIs
  doc.setFontSize(14)
  doc.setTextColor(0, 0, 0)
  doc.text('📊 Indicateurs Clés', 14, 60)
  
  let yPos = 70
  
  // KPI 1: Volume Total
  doc.setFontSize(11)
  doc.setTextColor(37, 99, 235)
  doc.text('Volume Total:', 14, yPos)
  doc.setTextColor(0, 0, 0)
  doc.text(formatAmount(kpis.totalVolume), 60, yPos)
  if (kpis.volumeTrend !== 'stable') {
    doc.setTextColor(kpis.volumeTrend === 'up' ? 34 : 220, kpis.volumeTrend === 'up' ? 197 : 38, kpis.volumeTrend === 'up' ? 94 : 38)
    doc.text(`${kpis.volumeTrend === 'up' ? '↑' : '↓'} ${kpis.volumeTrendValue}`, 120, yPos)
  }
  yPos += 10
  
  // KPI 2: Transactions
  doc.setTextColor(16, 185, 129)
  doc.text('Nombre de Transactions:', 14, yPos)
  doc.setTextColor(0, 0, 0)
  doc.text(kpis.totalTransactions.toString(), 60, yPos)
  if (kpis.transactionTrend !== 'stable') {
    doc.setTextColor(kpis.transactionTrend === 'up' ? 34 : 220, kpis.transactionTrend === 'up' ? 197 : 38, kpis.transactionTrend === 'up' ? 94 : 38)
    doc.text(`${kpis.transactionTrend === 'up' ? '↑' : '↓'} ${kpis.transactionTrendValue}`, 120, yPos)
  }
  yPos += 10
  
  // KPI 3: Montant Moyen
  doc.setTextColor(139, 92, 246)
  doc.text('Montant Moyen:', 14, yPos)
  doc.setTextColor(0, 0, 0)
  doc.text(formatAmount(kpis.avgTransactionAmount), 60, yPos)
  yPos += 15
  
  // Section Détails
  doc.setFontSize(14)
  doc.setTextColor(0, 0, 0)
  doc.text('💰 Détails par Type', 14, yPos)
  yPos += 10
  
  // Tableau des détails
  const detailsData = [
    ['Dépôts', formatAmount(kpis.totalDeposits)],
    ['Retraits', formatAmount(kpis.totalWithdrawals)],
    ['Transferts', formatAmount(kpis.totalTransfers)]
  ]
  
  doc.autoTable({
    startY: yPos,
    head: [['Type', 'Montant']],
    body: detailsData,
    theme: 'striped',
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 10,
      cellPadding: 4
    },
    columnStyles: {
      0: { cellWidth: 80 },
      1: { cellWidth: 100, halign: 'right' }
    }
  })
  
  yPos = doc.lastAutoTable.finalY + 15
  
  // Section Données Temporelles (si espace disponible)
  if (yPos < 240 && chartData.length > 0) {
    doc.setFontSize(14)
    doc.setTextColor(0, 0, 0)
    doc.text('📈 Évolution Temporelle', 14, yPos)
    yPos += 10
    
    // Prendre les 10 derniers points de données
    const recentData = chartData.slice(-10)
    const timelineData = recentData.map(d => [
      d.name,
      formatAmount(d.Dépôts || 0),
      formatAmount(d.Retraits || 0),
      formatAmount(d.Transferts || 0)
    ])
    
    doc.autoTable({
      startY: yPos,
      head: [['Date', 'Dépôts', 'Retraits', 'Transferts']],
      body: timelineData,
      theme: 'grid',
      headStyles: {
        fillColor: [37, 99, 235],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 9
      },
      styles: {
        fontSize: 8,
        cellPadding: 2
      },
      columnStyles: {
        0: { cellWidth: 25 },
        1: { cellWidth: 50, halign: 'right' },
        2: { cellWidth: 50, halign: 'right' },
        3: { cellWidth: 50, halign: 'right' }
      }
    })
  }
  
  // Pied de page
  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(150, 150, 150)
    doc.text(
      `Page ${i} sur ${pageCount} - Rapport Analytique MiniBank`,
      doc.internal.pageSize.width / 2,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    )
  }
  
  // Télécharger
  doc.save(`rapport_analytique_${Date.now()}.pdf`)
}

export const exportAnalyticsToExcel = (kpis, chartData, periodLabel, user) => {
  const wb = XLSX.utils.book_new()
  
  // Feuille 1: Résumé KPIs
  const kpiData = [
    ['Rapport Analytique MiniBank', ''],
    ['Période', periodLabel],
    ['Généré le', formatDate(new Date())],
    ['Par', `${user.firstName} ${user.lastName} (${user.role})`],
    ['', ''],
    ['INDICATEURS CLÉS', ''],
    ['Volume Total', kpis.totalVolume],
    ['Tendance Volume', `${kpis.volumeTrend === 'up' ? '↑' : kpis.volumeTrend === 'down' ? '↓' : '→'} ${kpis.volumeTrendValue}`],
    ['Nombre de Transactions', kpis.totalTransactions],
    ['Tendance Transactions', `${kpis.transactionTrend === 'up' ? '↑' : kpis.transactionTrend === 'down' ? '↓' : '→'} ${kpis.transactionTrendValue}`],
    ['Montant Moyen', kpis.avgTransactionAmount],
    ['', ''],
    ['DÉTAILS PAR TYPE', ''],
    ['Dépôts', kpis.totalDeposits],
    ['Retraits', kpis.totalWithdrawals],
    ['Transferts', kpis.totalTransfers]
  ]
  
  const wsKPI = XLSX.utils.aoa_to_sheet(kpiData)
  
  // Largeur des colonnes
  wsKPI['!cols'] = [
    { wch: 30 },
    { wch: 20 }
  ]
  
  XLSX.utils.book_append_sheet(wb, wsKPI, 'Résumé')
  
  // Feuille 2: Données Temporelles
  if (chartData.length > 0) {
    const timelineData = chartData.map(d => ({
      'Date': d.name,
      'Dépôts (FCFA)': d.Dépôts || 0,
      'Retraits (FCFA)': d.Retraits || 0,
      'Transferts (FCFA)': d.Transferts || 0,
      'Total (FCFA)': d.Total || 0
    }))
    
    const wsTimeline = XLSX.utils.json_to_sheet(timelineData)
    
    wsTimeline['!cols'] = [
      { wch: 12 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 }
    ]
    
    XLSX.utils.book_append_sheet(wb, wsTimeline, 'Évolution')
  }
  
  // Télécharger
  XLSX.writeFile(wb, `rapport_analytique_${Date.now()}.xlsx`)
}
