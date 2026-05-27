import { useState } from 'react'
import { FaFileExport, FaFilePdf, FaFileExcel, FaChevronDown } from 'react-icons/fa'

const ExportButton = ({ onExportPDF, onExportExcel, label = "Exporter" }) => {
  const [showMenu, setShowMenu] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors duration-200 shadow-sm"
      >
        <FaFileExport />
        <span>{label}</span>
        <FaChevronDown className={`transition-transform duration-200 ${showMenu ? 'rotate-180' : ''}`} />
      </button>

      {showMenu && (
        <>
          {/* Overlay pour fermer le menu */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowMenu(false)}
          ></div>

          {/* Menu déroulant */}
          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20 overflow-hidden">
            <button
              onClick={() => {
                onExportPDF()
                setShowMenu(false)
              }}
              className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 text-left"
            >
              <FaFilePdf className="text-red-600" size={18} />
              <span className="text-gray-700 dark:text-gray-300">Exporter en PDF</span>
            </button>

            <div className="border-t border-gray-200 dark:border-gray-700"></div>

            <button
              onClick={() => {
                onExportExcel()
                setShowMenu(false)
              }}
              className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 text-left"
            >
              <FaFileExcel className="text-green-600" size={18} />
              <span className="text-gray-700 dark:text-gray-300">Exporter en Excel</span>
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default ExportButton
