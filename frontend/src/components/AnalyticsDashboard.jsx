import { useState, useEffect, useMemo, useRef } from 'react'
import { 
  FaChartLine, FaMoneyBillWave, FaExchangeAlt, FaUsers, 
  FaArrowUp, FaArrowDown, FaDownload, FaFilePdf, FaFileExcel 
} from 'react-icons/fa'
import PeriodSelector from './PeriodSelector'
import KPICard from './KPICard'
import AdvancedCharts from './AdvancedCharts'
import { format, subDays, startOfDay, endOfDay, isWithinInterval } from 'date-fns'
import { fr } from 'date-fns/locale'
import { exportAnalyticsToPDF, exportAnalyticsToExcel } from '../utils/exportUtils'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-toastify'

const AnalyticsDashboard = ({ transactions = [], users = [], role = 'agent' }) => {
  const { user } = useAuth()
  const [selectedPeriod, setSelectedPeriod] = useState('month')
  const [customRange, setCustomRange] = useState({
    start: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd')
  })
  const [showExportMenu, setShowExportMenu] = useState(false)
  const exportMenuRef = useRef(null)

  // Fermer le menu d'export quand on clique en dehors
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
        setShowExportMenu(false)
      }
    }

    if (showExportMenu) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showExportMenu])

  // Calculer la plage de dates selon la période sélectionnée
  const getDateRange = () => {
    const now = new Date()
    let start, end

    switch (selectedPeriod) {
      case 'today':
        start = startOfDay(now)
        end = endOfDay(now)
        break
      case 'week':
        start = subDays(now, 7)
        end = now
        break
      case 'month':
        start = subDays(now, 30)
        end = now
        break
      case 'quarter':
        start = subDays(now, 90)
        end = now
        break
      case 'year':
        start = subDays(now, 365)
        end = now
        break
      case 'custom':
        start = new Date(customRange.start)
        end = new Date(customRange.end)
        break
      default:
        start = subDays(now, 30)
        end = now
    }

    return { start, end }
  }

  // Filtrer les transactions selon la période
  const filteredTransactions = useMemo(() => {
    const { start, end } = getDateRange()
    return transactions.filter(t => {
      const transactionDate = new Date(t.createdAt)
      return isWithinInterval(transactionDate, { start, end })
    })
  }, [transactions, selectedPeriod, customRange])

  // Calculer les KPIs
  const kpis = useMemo(() => {
    const deposits = filteredTransactions.filter(t => t.type === 'deposit')
    const withdrawals = filteredTransactions.filter(t => t.type === 'withdrawal')
    const transfers = filteredTransactions.filter(t => t.type === 'transfer')

    const totalDeposits = deposits.reduce((sum, t) => sum + t.amount, 0)
    const totalWithdrawals = withdrawals.reduce((sum, t) => sum + t.amount, 0)
    const totalTransfers = transfers.reduce((sum, t) => sum + t.amount, 0)
    const totalVolume = totalDeposits + totalWithdrawals + totalTransfers

    // Calculer les tendances (comparaison avec période précédente)
    const { start, end } = getDateRange()
    const periodDuration = end - start
    const previousStart = new Date(start.getTime() - periodDuration)
    const previousEnd = start

    const previousTransactions = transactions.filter(t => {
      const transactionDate = new Date(t.createdAt)
      return isWithinInterval(transactionDate, { start: previousStart, end: previousEnd })
    })

    const previousVolume = previousTransactions.reduce((sum, t) => sum + t.amount, 0)
    const volumeTrend = previousVolume > 0 
      ? ((totalVolume - previousVolume) / previousVolume * 100).toFixed(1)
      : 0

    return {
      totalTransactions: filteredTransactions.length,
      totalVolume,
      totalDeposits,
      totalWithdrawals,
      totalTransfers,
      avgTransactionAmount: filteredTransactions.length > 0 
        ? Math.round(totalVolume / filteredTransactions.length)
        : 0,
      volumeTrend: volumeTrend > 0 ? 'up' : volumeTrend < 0 ? 'down' : 'stable',
      volumeTrendValue: `${Math.abs(volumeTrend)}%`,
      transactionTrend: filteredTransactions.length > previousTransactions.length ? 'up' : 'down',
      transactionTrendValue: previousTransactions.length > 0
        ? `${Math.abs(((filteredTransactions.length - previousTransactions.length) / previousTransactions.length * 100)).toFixed(1)}%`
        : '0%'
    }
  }, [filteredTransactions, transactions, selectedPeriod, customRange])

  // Préparer les données pour les graphiques
  const chartData = useMemo(() => {
    const { start, end } = getDateRange()
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24))
    
    // Grouper par jour
    const dataByDay = {}
    for (let i = 0; i <= days; i++) {
      const date = subDays(end, days - i)
      const dateKey = format(date, 'dd/MM')
      dataByDay[dateKey] = {
        name: dateKey,
        Dépôts: 0,
        Retraits: 0,
        Transferts: 0,
        Total: 0
      }
    }

    filteredTransactions.forEach(t => {
      const dateKey = format(new Date(t.createdAt), 'dd/MM')
      if (dataByDay[dateKey]) {
        if (t.type === 'deposit') dataByDay[dateKey].Dépôts += t.amount
        if (t.type === 'withdrawal') dataByDay[dateKey].Retraits += t.amount
        if (t.type === 'transfer') dataByDay[dateKey].Transferts += t.amount
        dataByDay[dateKey].Total += t.amount
      }
    })

    return Object.values(dataByDay)
  }, [filteredTransactions, selectedPeriod, customRange])

  // Données pour le graphique en camembert (répartition par type)
  const pieData = useMemo(() => {
    const deposits = filteredTransactions.filter(t => t.type === 'deposit').reduce((sum, t) => sum + t.amount, 0)
    const withdrawals = filteredTransactions.filter(t => t.type === 'withdrawal').reduce((sum, t) => sum + t.amount, 0)
    const transfers = filteredTransactions.filter(t => t.type === 'transfer').reduce((sum, t) => sum + t.amount, 0)

    return [
      { name: 'Dépôts', value: deposits },
      { name: 'Retraits', value: withdrawals },
      { name: 'Transferts', value: transfers }
    ].filter(item => item.value > 0)
  }, [filteredTransactions])

  // Obtenir le label de la période pour l'export
  const getPeriodLabel = () => {
    const labels = {
      'today': "Aujourd'hui",
      'week': 'Cette semaine (7 derniers jours)',
      'month': 'Ce mois (30 derniers jours)',
      'quarter': 'Ce trimestre (90 derniers jours)',
      'year': 'Cette année (365 derniers jours)',
      'custom': `Du ${format(new Date(customRange.start), 'dd/MM/yyyy')} au ${format(new Date(customRange.end), 'dd/MM/yyyy')}`
    }
    return labels[selectedPeriod] || 'Période personnalisée'
  }

  // Fonctions d'export
  const handleExportPDF = () => {
    try {
      exportAnalyticsToPDF(kpis, chartData, getPeriodLabel(), user)
      toast.success('Rapport PDF téléchargé avec succès')
      setShowExportMenu(false)
    } catch (error) {
      toast.error('Erreur lors de l\'export PDF')
      console.error(error)
    }
  }

  const handleExportExcel = () => {
    try {
      exportAnalyticsToExcel(kpis, chartData, getPeriodLabel(), user)
      toast.success('Rapport Excel téléchargé avec succès')
      setShowExportMenu(false)
    } catch (error) {
      toast.error('Erreur lors de l\'export Excel')
      console.error(error)
    }
  }

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <PeriodSelector
        selectedPeriod={selectedPeriod}
        onPeriodChange={setSelectedPeriod}
        customRange={customRange}
        onCustomRangeChange={setCustomRange}
      />

      {/* KPIs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Volume Total"
          value={`${kpis.totalVolume.toLocaleString()} FCFA`}
          icon={<FaMoneyBillWave size={24} />}
          color="blue"
          trend={kpis.volumeTrend}
          trendValue={kpis.volumeTrendValue}
          subtitle="vs période précédente"
        />
        <KPICard
          title="Transactions"
          value={kpis.totalTransactions}
          icon={<FaExchangeAlt size={24} />}
          color="green"
          trend={kpis.transactionTrend}
          trendValue={kpis.transactionTrendValue}
          subtitle="vs période précédente"
        />
        <KPICard
          title="Montant Moyen"
          value={`${kpis.avgTransactionAmount.toLocaleString()} FCFA`}
          icon={<FaChartLine size={24} />}
          color="purple"
          subtitle="par transaction"
        />
        <KPICard
          title="Dépôts"
          value={`${kpis.totalDeposits.toLocaleString()} FCFA`}
          icon={<FaArrowDown size={24} />}
          color="green"
          subtitle={`${filteredTransactions.filter(t => t.type === 'deposit').length} transactions`}
        />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <KPICard
          title="Retraits"
          value={`${kpis.totalWithdrawals.toLocaleString()} FCFA`}
          icon={<FaArrowUp size={24} />}
          color="orange"
          subtitle={`${filteredTransactions.filter(t => t.type === 'withdrawal').length} transactions`}
        />
        <KPICard
          title="Transferts"
          value={`${kpis.totalTransfers.toLocaleString()} FCFA`}
          icon={<FaExchangeAlt size={24} />}
          color="indigo"
          subtitle={`${filteredTransactions.filter(t => t.type === 'transfer').length} transactions`}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line Chart - Evolution */}
        <AdvancedCharts
          data={chartData}
          type="line"
          title="📈 Évolution du volume"
          dataKey="Total"
          color="#3B82F6"
        />

        {/* Pie Chart - Répartition */}
        <AdvancedCharts
          data={pieData}
          type="pie"
          title="🥧 Répartition par type"
        />
      </div>

      {/* Bar Chart - Comparaison par type */}
      <AdvancedCharts
        data={chartData}
        type="bar"
        title="📊 Comparaison par type de transaction"
        dataKey={['Dépôts', 'Retraits', 'Transferts']}
      />

      {/* Area Chart - Volume cumulé */}
      <AdvancedCharts
        data={chartData}
        type="area"
        title="📉 Volume cumulé par type"
        dataKey={['Dépôts', 'Retraits', 'Transferts']}
      />

      {/* Export Button */}
      <div className="flex justify-end relative" ref={exportMenuRef}>
        <button 
          onClick={() => setShowExportMenu(!showExportMenu)}
          className="btn-primary flex items-center gap-2"
        >
          <FaDownload />
          Exporter le rapport
        </button>

        {/* Export Menu */}
        {showExportMenu && (
          <div className="absolute right-0 top-12 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-2 z-10 min-w-[200px]">
            <button
              onClick={handleExportPDF}
              className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3 text-gray-700 dark:text-gray-300 transition"
            >
              <FaFilePdf className="text-red-500" size={20} />
              <div>
                <p className="font-semibold">Export PDF</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Rapport complet</p>
              </div>
            </button>
            <button
              onClick={handleExportExcel}
              className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3 text-gray-700 dark:text-gray-300 transition"
            >
              <FaFileExcel className="text-green-500" size={20} />
              <div>
                <p className="font-semibold">Export Excel</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Données brutes</p>
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default AnalyticsDashboard
