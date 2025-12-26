const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
  description: { type: String, required: true },
  amount: { type: Number, required: true }, // Total bill amount
  date: { type: Date, default: Date.now },
  
  // Who paid the bill? (Usually one person for simplicity)
  payer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Which group does this belong to?
  group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
  
  // How is the bill split?
  splitType: { 
    type: String, 
    enum: ['EQUAL', 'EXACT', 'PERCENTAGE'], 
    required: true 
  },
  
  // The details of who owes what
  splits: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    amount: { type: Number },     // The calculated amount this user owes
    percentage: { type: Number }  // Optional: Used only if splitType is 'PERCENTAGE'
  }]
});

module.exports = mongoose.model('Expense', ExpenseSchema);