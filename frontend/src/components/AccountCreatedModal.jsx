import { FaTimes, FaDownload, FaCopy, FaCheckCircle } from 'react-icons/fa'
import { toast } from 'react-toastify'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

const AccountCreatedModal = ({ user, credentials, onClose }) => {
  const { phoneNumber, password, accountNumber } = credentials

  // Copier les informations
  const handleCopy = () => {
    const text = `
MINIBANK - Informations de Compte

Nom complet: ${user.firstName} ${user.lastName}
Téléphone: ${phoneNumber}
Mot de passe: ${password}
Numéro de compte: ${accountNumber}
Rôle: ${user.role === 'client' ? 'Client' : user.role === 'distributor' ? 'Distributeur' : 'Agent'}

⚠️ IMPORTANT:
- Utilisez le téléphone et le mot de passe pour vous connecter
- Changez votre mot de passe après la première connexion
- Ne partagez jamais votre mot de passe
    `.trim()

    navigator.clipboard.writeText(text)
    toast.success('Informations copiées !')
  }

  // Générer le PDF
  const handleDownloadPDF = () => {
    try {
      const doc = new jsPDF()
      const pageWidth = doc.internal.pageSize.width
      const pageHeight = doc.internal.pageSize.height

      // En-tête avec logo/titre
      doc.setFillColor(59, 130, 246) // Bleu
      doc.rect(0, 0, pageWidth, 40, 'F')
      
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(24)
      doc.setFont('helvetica', 'bold')
      doc.text('MINIBANK', pageWidth / 2, 20, { align: 'center' })
      
      doc.setFontSize(12)
      doc.setFont('helvetica', 'normal')
      doc.text('Reçu d\'Ouverture de Compte', pageWidth / 2, 30, { align: 'center' })

      // Date
      doc.setTextColor(100, 100, 100)
      doc.setFontSize(10)
      const today = new Date().toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
      doc.text(`Date: ${today}`, 20, 50)

      // Informations du compte
      doc.setTextColor(0, 0, 0)
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.text('INFORMATIONS DU COMPTE', 20, 65)

      // Tableau des informations
      doc.autoTable({
        startY: 72,
        head: [['Champ', 'Valeur']],
        body: [
          ['Nom complet', `${user.firstName} ${user.lastName}`],
          ['Numéro de téléphone', phoneNumber],
          ['Email', user.email || 'Non renseigné'],
          ['Numéro de compte', accountNumber],
          ['Type de compte', user.role === 'client' ? 'Client' : user.role === 'distributor' ? 'Distributeur' : 'Agent'],
          ['Solde initial', '0 FCFA']
        ],
        theme: 'striped',
        headStyles: {
          fillColor: [59, 130, 246],
          textColor: 255,
          fontStyle: 'bold'
        },
        styles: {
          fontSize: 11,
          cellPadding: 5
        },
        columnStyles: {
          0: { fontStyle: 'bold', cellWidth: 70 },
          1: { cellWidth: 110 }
        }
      })

      // Identifiants de connexion
      const finalY = doc.lastAutoTable.finalY + 15
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(220, 38, 38) // Rouge
      doc.text('IDENTIFIANTS DE CONNEXION', 20, finalY)

      doc.autoTable({
        startY: finalY + 5,
        head: [['Identifiant', 'Valeur']],
        body: [
          ['Téléphone (Login)', phoneNumber],
          ['Mot de passe', password]
        ],
        theme: 'grid',
        headStyles: {
          fillColor: [220, 38, 38],
          textColor: 255,
          fontStyle: 'bold'
        },
        styles: {
          fontSize: 12,
          cellPadding: 6,
          fontStyle: 'bold'
        },
        columnStyles: {
          0: { cellWidth: 70 },
          1: { cellWidth: 110, fillColor: [254, 226, 226] }
        }
      })

      // Instructions importantes
      const instructionsY = doc.lastAutoTable.finalY + 15
      doc.setFillColor(254, 243, 199) // Jaune clair
      doc.rect(15, instructionsY, pageWidth - 30, 50, 'F')
      
      doc.setDrawColor(251, 191, 36) // Bordure jaune
      doc.setLineWidth(0.5)
      doc.rect(15, instructionsY, pageWidth - 30, 50)

      doc.setTextColor(146, 64, 14) // Texte marron
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.text('INSTRUCTIONS IMPORTANTES', 20, instructionsY + 10)

      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      const instructions = [
        '1. Utilisez votre numero de telephone et mot de passe pour vous connecter',
        '2. Changez votre mot de passe immediatement apres la premiere connexion',
        '3. Ne partagez JAMAIS votre mot de passe avec qui que ce soit',
        '4. Conservez ce document en lieu sur'
      ]

      let yPos = instructionsY + 20
      instructions.forEach(instruction => {
        doc.text(instruction, 22, yPos)
        yPos += 7
      })

      // Pied de page
      doc.setFontSize(8)
      doc.setTextColor(150, 150, 150)
      doc.setFont('helvetica', 'italic')
      doc.text('MiniBank - Votre partenaire financier de confiance', pageWidth / 2, pageHeight - 15, { align: 'center' })
      doc.text('Pour toute assistance, contactez votre agent', pageWidth / 2, pageHeight - 10, { align: 'center' })

      // Télécharger le PDF
      doc.save(`MiniBank_Compte_${accountNumber}.pdf`)
      toast.success('PDF téléchargé avec succès !')
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error)
      toast.error('Erreur lors de la génération du PDF: ' + error.message)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8 animate-fadeIn max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center">
              <FaCheckCircle className="text-white text-3xl" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900">Compte Créé avec Succès !</h3>
              <p className="text-sm text-gray-500">Informations à communiquer au client</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <FaTimes size={24} />
          </button>
        </div>

        {/* Informations du compte */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 mb-6 border-2 border-blue-200">
          <h4 className="text-lg font-bold text-gray-900 mb-4">Informations du Compte</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Nom complet</p>
              <p className="font-semibold text-gray-900">{user.firstName} {user.lastName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Type de compte</p>
              <p className="font-semibold text-gray-900">
                {user.role === 'client' ? 'Client' : user.role === 'distributor' ? 'Distributeur' : 'Agent'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Numéro de compte</p>
              <p className="font-bold text-blue-600 text-lg">{accountNumber}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Solde initial</p>
              <p className="font-semibold text-gray-900">0 FCFA</p>
            </div>
          </div>
        </div>

        {/* Identifiants de connexion */}
        <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-6 mb-6 border-2 border-red-200">
          <h4 className="text-lg font-bold text-red-900 mb-2 flex items-center">
            <span className="mr-2">🔐</span>
            Identifiants de Connexion
          </h4>
          <p className="text-sm text-red-700 mb-4">À communiquer au client en toute sécurité</p>
          
          <div className="bg-white rounded-lg p-4 space-y-3">
            <div>
              <p className="text-sm text-gray-600">Téléphone (Login)</p>
              <p className="font-bold text-gray-900 text-xl">{phoneNumber}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Mot de passe</p>
              <p className="font-bold text-red-600 text-xl">{password}</p>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-5 mb-6">
          <h4 className="text-md font-bold text-yellow-900 mb-3 flex items-center">
            <span className="mr-2">⚠️</span>
            Instructions Importantes
          </h4>
          <ul className="space-y-2 text-sm text-yellow-900">
            <li className="flex items-start">
              <span className="mr-2">1.</span>
              <span>Le client doit utiliser son <strong>numéro de téléphone</strong> et <strong>mot de passe</strong> pour se connecter</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">2.</span>
              <span>Le client doit <strong>changer son mot de passe</strong> immédiatement après la première connexion</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">3.</span>
              <span>Le <strong>numéro de compte</strong> est utilisé pour recevoir des transferts</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">4.</span>
              <span>Ne <strong>JAMAIS</strong> partager le mot de passe avec qui que ce soit</span>
            </li>
          </ul>
        </div>

        {/* Actions */}
        <div className="flex space-x-3">
          <button
            onClick={handleCopy}
            className="flex-1 bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-200 transition flex items-center justify-center"
          >
            <FaCopy className="mr-2" />
            Copier les informations
          </button>
          <button
            onClick={handleDownloadPDF}
            className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition flex items-center justify-center"
          >
            <FaDownload className="mr-2" />
            Télécharger le PDF
          </button>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-3 bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition"
        >
          Fermer
        </button>
      </div>
    </div>
  )
}

export default AccountCreatedModal
