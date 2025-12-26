require('dotenv').config();
const mongoose = require('mongoose');
const Expense = require('./models/Expense');
const Group = require('./models/group');

const createIndexes = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('🔌 Connected to MongoDB...');

    // Index 1: Find expenses by Group ID instantly
    // (We also sort by date usually, so a compound index is best)
    await Expense.collection.createIndex({ group: 1, date: -1 });
    console.log('✅ Expense Index Created');

    // Index 2: Find Groups by Member ID (for the Dashboard)
    await Group.collection.createIndex({ members: 1 });
    console.log('✅ Group Index Created');

    console.log('✨ Database Optimization Complete!');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

createIndexes();