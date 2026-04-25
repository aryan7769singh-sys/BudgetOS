import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { expenseAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Search, Filter, Edit3, Trash2, X, Download,
  Calendar, DollarSign, Tag, FileText, ChevronDown
} from 'lucide-react';
import { CATEGORIES, getCategoryInfo, formatCurrency, formatDate } from '../utils/constants';
import toast from 'react-hot-toast';

const ExpenseModal = ({ expense, onClose, onSave }) => {
  const [form, setForm] = useState({
    amount: expense?.amount || '',
    description: expense?.description || '',
    category: expense?.category || 'Miscellaneous',
    customCategory: expense?.customCategory || '',
    date: expense?.date ? new Date(expense.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    notes: expense?.notes || ''
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || !form.description) {
      toast.error('Amount and description are required');
      return;
    }
    setSaving(true);
    try {
      await onSave({ ...form, amount: Number(form.amount) });
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="glass-card p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white">
            {expense ? 'Edit Expense' : 'Add Expense'}
          </h3>
          <button onClick={onClose} className="p-2 rounded-lg text-dark-300 hover:text-white hover:bg-dark-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">
                <DollarSign className="w-3.5 h-3.5 inline mr-1" />Amount
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={form.amount}
                onChange={e => setForm({...form, amount: e.target.value})}
                placeholder="0.00"
                className="input-field"
                id="expense-amount"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">
                <Calendar className="w-3.5 h-3.5 inline mr-1" />Date
              </label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm({...form, date: e.target.value})}
                className="input-field"
                id="expense-date"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-200 mb-2">
              <FileText className="w-3.5 h-3.5 inline mr-1" />Description
            </label>
            <input
              type="text"
              value={form.description}
              onChange={e => setForm({...form, description: e.target.value})}
              placeholder="What was this expense for?"
              className="input-field"
              id="expense-description"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-200 mb-2">
              <Tag className="w-3.5 h-3.5 inline mr-1" />Category
            </label>
            <select
              value={form.category}
              onChange={e => setForm({...form, category: e.target.value})}
              className="input-field"
              id="expense-category"
            >
              {CATEGORIES.map(cat => (
                <option key={cat.name} value={cat.name}>{cat.icon} {cat.name}</option>
              ))}
            </select>
          </div>

          {form.category === 'Custom' && (
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">Custom Category Name</label>
              <input
                type="text"
                value={form.customCategory}
                onChange={e => setForm({...form, customCategory: e.target.value})}
                placeholder="Enter custom category"
                className="input-field"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-dark-200 mb-2">Notes (optional)</label>
            <textarea
              value={form.notes}
              onChange={e => setForm({...form, notes: e.target.value})}
              placeholder="Additional details..."
              rows={3}
              className="input-field resize-none"
              id="expense-notes"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-3 rounded-xl text-sm font-medium text-dark-200 bg-dark-700 hover:bg-dark-600 transition-colors"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 glow-btn py-3 text-sm disabled:opacity-50"
            >
              {saving ? 'Saving...' : (expense ? 'Update' : 'Add Expense')}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default function ExpensesPage() {
  const { user, refreshTeam } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, expense: null });
  const [filters, setFilters] = useState({ category: '', search: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  useEffect(() => {
    fetchExpenses();
  }, [filters.category]);

  const fetchExpenses = async (page = 1) => {
    try {
      setLoading(true);
      const params = { page, limit: 20 };
      if (filters.category) params.category = filters.category;
      
      const { data } = await expenseAPI.getAll(params);
      setExpenses(data.expenses);
      setPagination(data.pagination);
    } catch (err) {
      console.error('Failed to fetch expenses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (formData) => {
    const { data } = await expenseAPI.create(formData);
    if (data.budgetWarning) {
      toast(data.budgetWarning, { icon: '⚠️', duration: 6000 });
    }
    toast.success('Expense added!');
    fetchExpenses();
    refreshTeam();
  };

  const handleUpdate = async (formData) => {
    await expenseAPI.update(modal.expense._id, formData);
    toast.success('Expense updated!');
    fetchExpenses();
    refreshTeam();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense?')) return;
    try {
      await expenseAPI.delete(id);
      toast.success('Expense deleted');
      fetchExpenses();
      refreshTeam();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const handleExport = async () => {
    try {
      const { data } = await expenseAPI.exportCSV();
      const url = window.URL.createObjectURL(new Blob([data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `budgetos_expenses_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Report exported!');
    } catch (err) {
      toast.error('Export failed');
    }
  };

  const filteredExpenses = expenses.filter(exp =>
    !filters.search || 
    exp.description.toLowerCase().includes(filters.search.toLowerCase()) ||
    exp.category.toLowerCase().includes(filters.search.toLowerCase()) ||
    exp.addedBy?.name?.toLowerCase().includes(filters.search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-dark-300 text-sm">{pagination.total} total expenses</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-dark-200 bg-dark-700 hover:bg-dark-600 border border-dark-600/50 transition-all"
            id="export-btn"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            onClick={() => setModal({ open: true, expense: null })}
            className="glow-btn flex items-center gap-2 text-sm"
            id="add-expense-btn"
          >
            <Plus className="w-4 h-4" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card p-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input
              type="text"
              value={filters.search}
              onChange={e => setFilters({...filters, search: e.target.value})}
              placeholder="Search expenses..."
              className="input-field pl-11"
              id="search-expenses"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              showFilters ? 'bg-accent-primary/10 text-accent-primary' : 'bg-dark-700 text-dark-200 hover:text-white'
            }`}
          >
            <Filter className="w-4 h-4" />
            Filters
            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-4 border-t border-dark-600/30 mt-4">
                <label className="block text-sm font-medium text-dark-200 mb-2">Category</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilters({...filters, category: ''})}
                    className={`badge transition-all ${
                      !filters.category ? 'bg-accent-primary/20 text-accent-primary' : 'bg-dark-700 text-dark-300 hover:text-white'
                    }`}
                  >
                    All
                  </button>
                  {CATEGORIES.filter(c => c.name !== 'Custom').map(cat => (
                    <button
                      key={cat.name}
                      onClick={() => setFilters({...filters, category: cat.name})}
                      className={`badge transition-all ${
                        filters.category === cat.name ? 'text-white' : 'bg-dark-700 text-dark-300 hover:text-white'
                      }`}
                      style={filters.category === cat.name ? { background: `${cat.color}30`, color: cat.color } : {}}
                    >
                      {cat.icon} {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Expenses Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass-card overflow-hidden"
      >
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-3 border-accent-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredExpenses.length > 0 ? (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th>Added By</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.map((exp) => {
                    const cat = getCategoryInfo(exp.category);
                    const canEdit = exp.addedBy?._id === user?._id || user?.role === 'admin';
                    return (
                      <tr key={exp._id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <span className="text-lg">{cat.icon}</span>
                            <div>
                              <p className="font-medium text-white">{exp.description}</p>
                              {exp.notes && <p className="text-xs text-dark-400 mt-0.5 truncate max-w-[200px]">{exp.notes}</p>}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="badge" style={{ background: cat.bg, color: cat.color }}>
                            {exp.category === 'Custom' ? exp.customCategory : exp.category}
                          </span>
                        </td>
                        <td className="font-semibold text-white">{formatCurrency(exp.amount)}</td>
                        <td className="text-dark-200">{formatDate(exp.date)}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-[10px] font-bold text-white">
                              {exp.addedBy?.name?.charAt(0)}
                            </div>
                            <span className="text-sm text-dark-200">{exp.addedBy?.name}</span>
                          </div>
                        </td>
                        <td>
                          {canEdit && (
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => setModal({ open: true, expense: exp })}
                                className="p-2 rounded-lg text-dark-300 hover:text-accent-primary hover:bg-accent-primary/10 transition-all"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(exp._id)}
                                className="p-2 rounded-lg text-dark-300 hover:text-danger hover:bg-danger/10 transition-all"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-dark-600/30">
              {filteredExpenses.map((exp) => {
                const cat = getCategoryInfo(exp.category);
                const canEdit = exp.addedBy?._id === user?._id || user?.role === 'admin';
                return (
                  <div key={exp._id} className="p-4 flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: cat.bg }}>
                      {cat.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium text-white text-sm">{exp.description}</p>
                          <p className="text-xs text-dark-300 mt-0.5">{exp.addedBy?.name} · {formatDate(exp.date)}</p>
                        </div>
                        <p className="font-semibold text-white text-sm">{formatCurrency(exp.amount)}</p>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="badge text-[11px]" style={{ background: cat.bg, color: cat.color }}>
                          {exp.category}
                        </span>
                        {canEdit && (
                          <div className="flex gap-1">
                            <button onClick={() => setModal({ open: true, expense: exp })} className="p-1.5 text-dark-400 hover:text-accent-primary">
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleDelete(exp._id)} className="p-1.5 text-dark-400 hover:text-danger">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-center gap-2 p-4 border-t border-dark-600/30">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => fetchExpenses(p)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                      p === pagination.page
                        ? 'bg-accent-primary text-white'
                        : 'text-dark-300 hover:bg-dark-700 hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-dark-400">
            <DollarSign className="w-16 h-16 mb-4 opacity-20" />
            <p className="text-lg font-medium mb-2">No expenses found</p>
            <p className="text-sm mb-6">
              {filters.search || filters.category ? 'Try adjusting your filters' : 'Add your first expense to get started'}
            </p>
            {!filters.search && !filters.category && (
              <button
                onClick={() => setModal({ open: true, expense: null })}
                className="glow-btn text-sm"
              >
                <Plus className="w-4 h-4 inline mr-2" />
                Add First Expense
              </button>
            )}
          </div>
        )}
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {modal.open && (
          <ExpenseModal
            expense={modal.expense}
            onClose={() => setModal({ open: false, expense: null })}
            onSave={modal.expense ? handleUpdate : handleCreate}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
