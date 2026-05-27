const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import User model
const User = require('./models/User.model');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

// Generate account number
const generateAccountNumber = () => {
  const prefix = 'MB';
  const randomNumber = Math.floor(10000000 + Math.random() * 90000000);
  return `${prefix}${randomNumber}`;
};

// Seed data
const seedUsers = async () => {
  try {
    // Clear existing users
    await User.deleteMany({});
    console.log('🗑️  Existing users cleared');

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Create default users
    const users = [
      {
        firstName: 'Agent',
        lastName: 'Principal',
        phoneNumber: '1111111111',
        email: 'agent@minibank.com',
        password: hashedPassword,
        dateOfBirth: new Date('1985-01-01'),
        address: '123 Rue Agent, Dakar',
        identityCardNumber: 'AG001',
        accountNumber: generateAccountNumber(),
        role: 'agent',
        balance: 0,
        bonusBalance: 0,
        isBlocked: false,
      },
      {
        firstName: 'Distributeur',
        lastName: 'Test',
        phoneNumber: '2222222222',
        email: 'distributeur@minibank.com',
        password: hashedPassword,
        dateOfBirth: new Date('1990-05-15'),
        address: '456 Avenue Distributeur, Dakar',
        identityCardNumber: 'DT001',
        accountNumber: generateAccountNumber(),
        role: 'distributor',
        balance: 100000,
        bonusBalance: 0,
        isBlocked: false,
      },
      {
        firstName: 'Client',
        lastName: 'Demo',
        phoneNumber: '3333333333',
        email: 'client@minibank.com',
        password: hashedPassword,
        dateOfBirth: new Date('1995-08-20'),
        address: '789 Boulevard Client, Dakar',
        identityCardNumber: 'CL001',
        accountNumber: generateAccountNumber(),
        role: 'client',
        balance: 50000,
        bonusBalance: 0,
        isBlocked: false,
      },
    ];

    // Insert users
    const createdUsers = await User.insertMany(users);
    
    console.log('\n✅ Users created successfully!\n');
    console.log('═══════════════════════════════════════════════════════');
    console.log('📋 COMPTES DE TEST CRÉÉS');
    console.log('═══════════════════════════════════════════════════════\n');
    
    createdUsers.forEach(user => {
      console.log(`👤 ${user.role.toUpperCase()}`);
      console.log(`   Nom: ${user.firstName} ${user.lastName}`);
      console.log(`   Téléphone: ${user.phoneNumber}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Numéro de compte: ${user.accountNumber}`);
      console.log(`   Mot de passe: password123`);
      console.log(`   Solde: ${user.balance} FCFA`);
      console.log('');
    });
    
    console.log('═══════════════════════════════════════════════════════');
    console.log('🔐 Utilisez ces identifiants pour vous connecter');
    console.log('═══════════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
  } finally {
    mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
};

// Run seed
const run = async () => {
  await connectDB();
  await seedUsers();
};

run();
