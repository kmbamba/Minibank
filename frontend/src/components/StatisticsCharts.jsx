import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

const StatisticsCharts = ({ data, type = 'agent' }) => {
  if (!data) return null

  // Format data for charts
  const formatTransactionsByDay = (transactions) => {
    if (!transactions || transactions.length === 0) return []
    return transactions.map(item => ({
      date: new Date(item._id).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
      transactions: item.count,
      montant: item.amount
    }))
  }

  const formatTransactionsByType = (transactions) => {
    if (!transactions || transactions.length === 0) return []
    const typeLabels = {
      deposit: 'Dépôts',
      withdrawal: 'Retraits',
      transfer: 'Transferts'
    }
    return transactions.map(item => ({
      name: typeLabels[item._id] || item._id,
      value: item.count,
      amount: item.amount
    }))
  }

  const formatTransactionsByMonth = (transactions) => {
    if (!transactions || transactions.length === 0) return []
    return transactions.map(item => ({
      month: new Date(item._id + '-01').toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }),
      transactions: item.count,
      montant: item.amount
    }))
  }

  return (
    <div className="space-y-6">
      {/* Agent Charts */}
      {type === 'agent' && (
        <>
          {/* Transactions par jour */}
          {data.charts?.transactionsByDay && data.charts.transactionsByDay.length > 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                📈 Transactions des 7 derniers jours
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={formatTransactionsByDay(data.charts.transactionsByDay)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip 
                    formatter={(value, name) => {
                      if (name === 'montant') return [value.toLocaleString() + ' FCFA', 'Montant']
                      return [value, 'Transactions']
                    }}
                  />
                  <Legend />
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="transactions" 
                    stroke="#3B82F6" 
                    strokeWidth={2}
                    name="Nombre"
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="montant" 
                    stroke="#10B981" 
                    strokeWidth={2}
                    name="Montant (FCFA)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Transactions par type */}
          {data.charts?.transactionsByType && data.charts.transactionsByType.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Pie Chart */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  🥧 Répartition par type
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={formatTransactionsByType(data.charts.transactionsByType)}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {formatTransactionsByType(data.charts.transactionsByType).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Bar Chart */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  📊 Montants par type
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={formatTransactionsByType(data.charts.transactionsByType)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => value.toLocaleString() + ' FCFA'} />
                    <Legend />
                    <Bar dataKey="amount" fill="#3B82F6" name="Montant (FCFA)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </>
      )}

      {/* Distributor Charts */}
      {type === 'distributor' && data.charts?.transactionsByDay && data.charts.transactionsByDay.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            📈 Mes transactions (30 derniers jours)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={formatTransactionsByDay(data.charts.transactionsByDay)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => {
                  if (name === 'Montant (FCFA)') return [value.toLocaleString() + ' FCFA', name]
                  return [value, name]
                }}
              />
              <Legend />
              <Bar dataKey="transactions" fill="#3B82F6" name="Transactions" />
              <Bar dataKey="montant" fill="#10B981" name="Montant (FCFA)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Client Charts */}
      {type === 'client' && data.charts?.transactionsByMonth && data.charts.transactionsByMonth.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            📈 Mes transactions (6 derniers mois)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={formatTransactionsByMonth(data.charts.transactionsByMonth)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip 
                formatter={(value, name) => {
                  if (name === 'Montant (FCFA)') return [value.toLocaleString() + ' FCFA', name]
                  return [value, name]
                }}
              />
              <Legend />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="transactions" 
                stroke="#3B82F6" 
                strokeWidth={2}
                name="Transactions"
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="montant" 
                stroke="#10B981" 
                strokeWidth={2}
                name="Montant (FCFA)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

export default StatisticsCharts
