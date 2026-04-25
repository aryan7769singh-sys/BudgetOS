export const CATEGORIES = [
  { name: 'Food & Dining', color: '#f97316', icon: '🍕', bg: 'rgba(249, 115, 22, 0.12)' },
  { name: 'Travel', color: '#3b82f6', icon: '✈️', bg: 'rgba(59, 130, 246, 0.12)' },
  { name: 'Equipment', color: '#8b5cf6', icon: '🖥️', bg: 'rgba(139, 92, 246, 0.12)' },
  { name: 'Software', color: '#6366f1', icon: '💿', bg: 'rgba(99, 102, 241, 0.12)' },
  { name: 'Office Supplies', color: '#14b8a6', icon: '📎', bg: 'rgba(20, 184, 166, 0.12)' },
  { name: 'Marketing', color: '#ec4899', icon: '📢', bg: 'rgba(236, 72, 153, 0.12)' },
  { name: 'Entertainment', color: '#f59e0b', icon: '🎬', bg: 'rgba(245, 158, 11, 0.12)' },
  { name: 'Utilities', color: '#10b981', icon: '⚡', bg: 'rgba(16, 185, 129, 0.12)' },
  { name: 'Salary', color: '#06b6d4', icon: '💰', bg: 'rgba(6, 182, 212, 0.12)' },
  { name: 'Training', color: '#a855f7', icon: '📚', bg: 'rgba(168, 85, 247, 0.12)' },
  { name: 'Miscellaneous', color: '#64748b', icon: '📦', bg: 'rgba(100, 116, 139, 0.12)' },
  { name: 'Custom', color: '#94a3b8', icon: '🏷️', bg: 'rgba(148, 163, 184, 0.12)' }
];

export const getCategoryInfo = (categoryName) => {
  return CATEGORIES.find(c => c.name === categoryName) || CATEGORIES[CATEGORIES.length - 1];
};

export const CHART_COLORS = [
  '#6366f1', '#8b5cf6', '#a78bfa', '#f97316', '#3b82f6',
  '#10b981', '#f59e0b', '#ec4899', '#14b8a6', '#06b6d4',
  '#a855f7', '#64748b'
];

export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateShort = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
};

export const getMonthName = (month) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[month - 1] || '';
};
