const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const User = require('../models/user');

// POST /api/expenses - Add a new expense
router.post('/', async (req, res) => {
  try {
    const { description, amount, payer, group, splitType, members, splitValues } = req.body;
    // splitValues: Array of numbers. 
    // If EXACT, it's amounts [60, 40]. 
    // If PERCENTAGE, it's percs [50, 50]. 
    // If EQUAL, it's empty (we calculate it).

    let splits = [];

    // --- LOGIC: Calculate Splits based on Type ---

    if (splitType === 'EQUAL') {
      const totalMembers = members.length;
      const share = Math.floor((amount / totalMembers) * 100) / 100; // Round to 2 decimals
      const remainder = amount - (share * totalMembers);

      members.forEach((memberId, index) => {
        // Add remainder to the first person (to ensure total matches exactly)
        let finalAmount = share;
        if (index === 0) finalAmount += remainder;

        splits.push({
          user: memberId,
          amount: parseFloat(finalAmount.toFixed(2))
        });
      });

    } else if (splitType === 'EXACT') {
      // Validation: Sum of splits must equal total amount
      const sum = splitValues.reduce((a, b) => a + b, 0);
      if (sum !== amount) {
        return res.status(400).json({ msg: 'Split amounts do not equal total amount' });
      }

      members.forEach((memberId, index) => {
        splits.push({
          user: memberId,
          amount: splitValues[index]
        });
      });

    } else if (splitType === 'PERCENTAGE') {
      // Validation: Sum of percentages must equal 100
      const sum = splitValues.reduce((a, b) => a + b, 0);
      if (sum !== 100) {
        return res.status(400).json({ msg: 'Percentages do not add up to 100%' });
      }

      members.forEach((memberId, index) => {
        const calculatedAmount = (amount * splitValues[index]) / 100;
        splits.push({
          user: memberId,
          amount: parseFloat(calculatedAmount.toFixed(2)),
          percentage: splitValues[index]
        });
      });
    }

    // --- Create and Save Expense ---
    const expense = new Expense({
      description,
      amount,
      payer,
      group,
      splitType,
      splits
    });

    await expense.save();
    res.status(201).json(expense);

  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// GET /api/expenses/group/:groupId
router.get('/group/:groupId', async (req, res) => {
  try {
    const expenses = await Expense.find({ group: req.params.groupId })
      .sort({ date: -1 }) // Sort by newest first
      .populate('payer', 'name') // ONLY get the name, nothing else
      .populate('splits.user', 'name'); // ONLY get the name
      
    res.json(expenses);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// GET /api/expenses/balance/:groupId - Calculate Net Balance for everyone in the group
router.get('/balance/:groupId', async (req, res) => {
  try {
    const { groupId } = req.params;
    const expenses = await Expense.find({ group: groupId });

    // Initialize an object to store balances: { "userId": 0, ... }
    let balances = {};

    expenses.forEach(expense => {
      const payerId = expense.payer.toString();
      
      // 1. The Payer GETS back the full amount they paid (temporarily)
      if (!balances[payerId]) balances[payerId] = 0;
      balances[payerId] += expense.amount;

      // 2. Subtract the share of EVERY person involved in the split
      expense.splits.forEach(split => {
        const debtorId = split.user.toString();
        
        if (!balances[debtorId]) balances[debtorId] = 0;
        balances[debtorId] -= split.amount;
      });
    });

    // Formatting the result to make it readable
    // Positive Value (+) = You are OWED money (Receive)
    // Negative Value (-) = You OWE money (Pay)
    const result = Object.keys(balances).map(userId => ({
      user: userId,
      balance: parseFloat(balances[userId].toFixed(2))
    }));

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// POST /api/expenses/settle - Record a settlement (User A pays User B)
router.post('/settle', async (req, res) => {
  try {
    const { groupId, payer, recipient, amount } = req.body;

    const expense = new Expense({
      description: 'Settlement',
      amount: amount,
      date: Date.now(),
      payer: payer,
      group: groupId,
      splitType: 'EXACT', // Settlement is an exact transfer
      splits: [
        {
          user: recipient,
          amount: amount
        }
      ]
    });

    await expense.save();
    res.status(201).json(expense);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;