const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: [true, 'Please add an amount'],
    min: [0.01, 'Amount must be at least 0.01']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    trim: true,
    maxlength: [200, 'Description cannot be more than 200 characters']
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: [
      'Food & Dining',
      'Travel',
      'Equipment',
      'Software',
      'Office Supplies',
      'Marketing',
      'Entertainment',
      'Utilities',
      'Salary',
      'Training',
      'Miscellaneous',
      'Custom'
    ],
    default: 'Miscellaneous'
  },
  customCategory: {
    type: String,
    trim: true,
    maxlength: [50, 'Custom category cannot be more than 50 characters']
  },
  date: {
    type: Date,
    default: Date.now,
    required: true
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true
  },
  receipt: {
    type: String,
    default: ''
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot be more than 500 characters'],
    default: ''
  }
}, {
  timestamps: true
});

// Index for better query performance
expenseSchema.index({ team: 1, date: -1 });
expenseSchema.index({ team: 1, category: 1 });
expenseSchema.index({ addedBy: 1 });

module.exports = mongoose.model('Expense', expenseSchema);
