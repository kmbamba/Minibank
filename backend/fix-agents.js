const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./src/models/User.model');

const fixAgents = async () => {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Trouver tous les agents bloqués
    const blockedAgents = await User.find({ 
      role: 'agent', 
      isBlocked: true 
    });

    console.log(`\n📊 Agents bloqués trouvés : ${blockedAgents.length}`);

    if (blockedAgents.length > 0) {
      console.log('\n🔧 Déblocage en cours...');
      
      // Débloquer tous les agents
      const result = await User.updateMany(
        { role: 'agent', isBlocked: true },
        { $set: { isBlocked: false } }
      );

      console.log(`✅ ${result.modifiedCount} agent(s) débloqué(s)`);
    } else {
      console.log('✅ Aucun agent bloqué');
    }

    // Afficher tous les agents
    const allAgents = await User.find({ role: 'agent' });
    console.log('\n📋 Liste de tous les agents :');
    console.log('================================');
    allAgents.forEach(agent => {
      const status = agent.isBlocked ? '❌ BLOQUÉ' : '✅ ACTIF';
      console.log(`${status} - ${agent.firstName} ${agent.lastName}`);
      console.log(`   Téléphone: ${agent.phoneNumber}`);
      console.log(`   Email: ${agent.email || 'Non renseigné'}`);
      console.log(`   Compte: ${agent.accountNumber}`);
      console.log('');
    });

    console.log('================================');
    console.log(`\n✅ Total agents : ${allAgents.length}`);
    console.log('✅ Tous les agents sont maintenant actifs\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur :', error);
    process.exit(1);
  }
};

console.log('🔧 Script de correction des agents bloqués');
console.log('==========================================\n');

fixAgents();
