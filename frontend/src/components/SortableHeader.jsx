import { FaSortUp, FaSortDown, FaSort } from 'react-icons/fa'

const SortableHeader = ({ label, field, currentSort, onSort }) => {
  const handleClick = () => {
    if (currentSort.field === field) {
      // Si on clique sur la même colonne, inverser l'ordre
      onSort(field, currentSort.order === 'asc' ? 'desc' : 'asc')
    } else {
      // Sinon, trier par cette colonne en ordre croissant
      onSort(field, 'asc')
    }
  }

  const getSortIcon = () => {
    if (currentSort.field !== field) {
      return <FaSort className="text-gray-400" />
    }
    return currentSort.order === 'asc' 
      ? <FaSortUp className="text-blue-600" />
      : <FaSortDown className="text-blue-600" />
  }

  return (
    <button
      onClick={handleClick}
      className="flex items-center space-x-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200 font-semibold"
    >
      <span>{label}</span>
      {getSortIcon()}
    </button>
  )
}

export default SortableHeader
