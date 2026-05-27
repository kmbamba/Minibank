import { FaCalendarAlt, FaChevronDown } from 'react-icons/fa'

const PeriodSelector = ({ selectedPeriod, onPeriodChange, customRange, onCustomRangeChange }) => {
  const periods = [
    { value: 'today', label: "Aujourd'hui", icon: '📅' },
    { value: 'week', label: 'Cette semaine', icon: '📆' },
    { value: 'month', label: 'Ce mois', icon: '🗓️' },
    { value: 'quarter', label: 'Ce trimestre', icon: '📊' },
    { value: 'year', label: 'Cette année', icon: '📈' },
    { value: 'custom', label: 'Personnalisé', icon: '🎯' },
  ]

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 mb-6">
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        {/* Period Buttons */}
        <div className="flex flex-wrap gap-2">
          {periods.map((period) => (
            <button
              key={period.value}
              onClick={() => onPeriodChange(period.value)}
              className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
                selectedPeriod === period.value
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <span>{period.icon}</span>
              <span className="hidden sm:inline">{period.label}</span>
            </button>
          ))}
        </div>

        {/* Custom Date Range */}
        {selectedPeriod === 'custom' && (
          <div className="flex flex-col sm:flex-row gap-3 items-center">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Du :
              </label>
              <input
                type="date"
                value={customRange.start}
                onChange={(e) => onCustomRangeChange({ ...customRange, start: e.target.value })}
                className="input-field text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Au :
              </label>
              <input
                type="date"
                value={customRange.end}
                onChange={(e) => onCustomRangeChange({ ...customRange, end: e.target.value })}
                className="input-field text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {/* Period Info */}
      <div className="mt-3 text-sm text-gray-600 dark:text-gray-400">
        {selectedPeriod === 'today' && '📌 Affichage des données du jour'}
        {selectedPeriod === 'week' && '📌 Affichage des 7 derniers jours'}
        {selectedPeriod === 'month' && '📌 Affichage des 30 derniers jours'}
        {selectedPeriod === 'quarter' && '📌 Affichage des 90 derniers jours'}
        {selectedPeriod === 'year' && '📌 Affichage des 365 derniers jours'}
        {selectedPeriod === 'custom' && customRange.start && customRange.end && (
          `📌 Du ${new Date(customRange.start).toLocaleDateString('fr-FR')} au ${new Date(customRange.end).toLocaleDateString('fr-FR')}`
        )}
      </div>
    </div>
  )
}

export default PeriodSelector
