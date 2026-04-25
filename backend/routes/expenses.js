const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const Team = require('../models/Team');
const { protect } = require('../middleware/auth');

// @route   GET /api/expenses
// @desc    Get all expenses for user's team
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { category, startDate, endDate, user: userId, sort, limit, page } = req.query;
    
    const query = { team: req.user.team };

    // Filters
    if (category) query.category = category;
    if (userId) query.addedBy = userId;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    // Pagination
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 50;
    const skip = (pageNum - 1) * limitNum;

    // Sort
    let sortObj = { date: -1 };
    if (sort === 'amount_asc') sortObj = { amount: 1 };
    if (sort === 'amount_desc') sortObj = { amount: -1 };
    if (sort === 'date_asc') sortObj = { date: 1 };

    const total = await Expense.countDocuments(query);

    const expenses = await Expense.find(query)
      .populate('addedBy', 'name email avatar')
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum);

    res.json({
      expenses,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        limit: limitNum
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/expenses
// @desc    Create new expense
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { amount, description, category, customCategory, date, notes } = req.body;

    const expense = await Expense.create({
      amount,
      description,
      category,
      customCategory: category === 'Custom' ? customCategory : undefined,
      date: date || Date.now(),
      notes,
      addedBy: req.user._id,
      team: req.user.team
    });

    const populated = await Expense.findById(expense._id)
      .populate('addedBy', 'name email avatar');

    // Check budget threshold
    const team = await Team.findById(req.user.team);
    const totalExpenses = await Expense.aggregate([
      { $match: { team: req.user.team } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalSpent = totalExpenses.length > 0 ? totalExpenses[0].total : 0;
    const percentUsed = team.budget > 0 ? (totalSpent / team.budget) * 100 : 0;

    let budgetWarning = null;
    if (percentUsed >= 100) {
      budgetWarning = 'Budget exceeded! Total spending has surpassed the team budget.';
    } else if (percentUsed >= 90) {
      budgetWarning = 'Warning: 90% of the budget has been used.';
    } else if (percentUsed >= 75) {
      budgetWarning = 'Notice: 75% of the budget has been used.';
    }

    res.status(201).json({
      expense: populated,
      budgetWarning,
      budgetStatus: {
        totalSpent,
        budget: team.budget,
        remaining: team.budget - totalSpent,
        percentUsed: percentUsed.toFixed(1)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   PUT /api/expenses/:id
// @desc    Update expense
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Check ownership or admin
    if (expense.addedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this expense' });
    }

    const { amount, description, category, customCategory, date, notes } = req.body;

    expense.amount = amount || expense.amount;
    expense.description = description || expense.description;
    expense.category = category || expense.category;
    expense.customCategory = category === 'Custom' ? customCategory : expense.customCategory;
    expense.date = date || expense.date;
    expense.notes = notes !== undefined ? notes : expense.notes;

    await expense.save();

    const updated = await Expense.findById(expense._id)
      .populate('addedBy', 'name email avatar');

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/expenses/:id
// @desc    Delete expense
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Check ownership or admin
    if (expense.addedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this expense' });
    }

    await expense.deleteOne();

    res.json({ message: 'Expense removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/expenses/analytics
// @desc    Get analytics/charts data
// @access  Private
router.get('/analytics', protect, async (req, res) => {
  try {
    const teamId = req.user.team;

    // Category-wise spending
    const categoryData = await Expense.aggregate([
      { $match: { team: teamId } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }
    ]);

    // Monthly spending (last 12 months)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const monthlyData = await Expense.aggregate([
      {
        $match: {
          team: teamId,
          date: { $gte: twelveMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Daily spending (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyData = await Expense.aggregate([
      {
        $match: {
          team: teamId,
          date: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            day: { $dayOfMonth: '$date' }
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Top spenders
    const topSpenders = await Expense.aggregate([
      { $match: { team: teamId } },
      {
        $group: {
          _id: '$addedBy',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          name: '$user.name',
          email: '$user.email',
          total: 1,
          count: 1
        }
      }
    ]);

    // Recent expenses
    const recentExpenses = await Expense.find({ team: teamId })
      .populate('addedBy', 'name email avatar')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      categoryData,
      monthlyData,
      dailyData,
      topSpenders,
      recentExpenses
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/expenses/export
// @desc    Export expenses as CSV
// @access  Private
router.get('/export', protect, async (req, res) => {
  try {
    const expenses = await Expense.find({ team: req.user.team })
      .populate('addedBy', 'name email')
      .sort({ date: -1 });

    // Generate CSV
    const headers = 'Date,Description,Category,Amount,Added By,Notes\n';
    const rows = expenses.map(e => {
      const date = new Date(e.date).toLocaleDateString();
      const desc = `"${e.description.replace(/"/g, '""')}"`;
      const cat = e.category === 'Custom' ? e.customCategory : e.category;
      const addedBy = e.addedBy ? e.addedBy.name : 'Unknown';
      const notes = `"${(e.notes || '').replace(/"/g, '""')}"`;
      return `${date},${desc},${cat},${e.amount},${addedBy},${notes}`;
    }).join('\n');

    const csv = headers + rows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=expenses_export.csv');
    res.send(csv);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
