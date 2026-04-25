const express = require('express');
const router = express.Router();
const Team = require('../models/Team');
const User = require('../models/User');
const Expense = require('../models/Expense');
const { protect, adminOnly } = require('../middleware/auth');

// @route   GET /api/teams/my-team
// @desc    Get current user's team
// @access  Private
router.get('/my-team', protect, async (req, res) => {
  try {
    const team = await Team.findById(req.user.team)
      .populate('members', 'name email role avatar')
      .populate('owner', 'name email');

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Calculate total spent
    const expenses = await Expense.aggregate([
      { $match: { team: team._id } },
      { $group: { _id: null, totalSpent: { $sum: '$amount' } } }
    ]);

    const totalSpent = expenses.length > 0 ? expenses[0].totalSpent : 0;

    res.json({
      ...team.toObject(),
      totalSpent,
      remaining: team.budget - totalSpent,
      percentUsed: team.budget > 0 ? ((totalSpent / team.budget) * 100).toFixed(1) : 0
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/teams/:id
// @desc    Update team (budget, name, etc.)
// @access  Private/Admin
router.put('/:id', protect, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Only admin can update
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can update team settings' });
    }

    const { name, budget, description, currency } = req.body;
    
    if (name) team.name = name;
    if (budget !== undefined) team.budget = budget;
    if (description !== undefined) team.description = description;
    if (currency) team.currency = currency;

    await team.save();

    const updatedTeam = await Team.findById(team._id)
      .populate('members', 'name email role avatar')
      .populate('owner', 'name email');

    res.json(updatedTeam);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/teams/members/:userId
// @desc    Remove a member from team
// @access  Private/Admin
router.delete('/members/:userId', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can remove members' });
    }

    const team = await Team.findById(req.user.team);
    
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    team.members = team.members.filter(m => m.toString() !== req.params.userId);
    await team.save();

    // Update user's team reference
    await User.findByIdAndUpdate(req.params.userId, { team: null });

    res.json({ message: 'Member removed successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
