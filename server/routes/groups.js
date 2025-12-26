const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Group = require('../models/group');
const User = require('../models/user'); // We need this to validate users

// POST /api/groups - Create a new group (with optional members)
router.post('/', auth, async (req, res) => {
  try {
    const { name, members } = req.body; // members = array of User IDs

    // Ensure the creator is always in the member list
    const initialMembers = [req.user.id];

    // If other members were selected, add them (avoiding duplicates)
    if (members && members.length > 0) {
      members.forEach(memberId => {
        if (memberId !== req.user.id) {
          initialMembers.push(memberId);
        }
      });
    }

    const newGroup = new Group({
      name,
      creator: req.user.id,
      members: initialMembers
    });

    const group = await newGroup.save();
    res.json(group);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// GET /api/groups - Get groups for the logged-in user
router.get('/', auth, async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user.id })
      .populate('members', 'name email')
      .sort({ date: -1 });
    res.json(groups);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// PUT /api/groups/addMember - Add a user to an existing group (Creator Only)
router.put('/addMember', auth, async (req, res) => {
  try {
    const { groupId, memberId } = req.body;

    // 1. Find the group
    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ msg: 'Group not found' });

    // 2. Check if the logged-in user is the Creator
    if (group.creator.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized. Only the creator can add members.' });
    }

    // 3. Check if user is already in the group
    if (group.members.includes(memberId)) {
      return res.status(400).json({ msg: 'User already in group' });
    }

    // 4. Add the new member
    group.members.push(memberId);
    await group.save();

    // Return the full group details (with names)
    const fullGroup = await Group.findById(groupId).populate('members', 'name email');
    res.json(fullGroup);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;