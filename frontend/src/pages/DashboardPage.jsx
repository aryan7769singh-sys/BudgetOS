import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { expenseAPI } from '../services/api';
import { motion } from 'framer-motion';
import {
  DollarSign, TrendingUp, TrendingDown, Wallet, ArrowUpRight,
  ArrowDownRight, Activity, PieChart as PieIcon
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { formatCurrency, getCategoryInfo, CHART_COLORS, formatDate, getMonthName } from '../utils/constants';

const StatCard = ({ title, value, subtitle, icon: Icon, trend, color, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className="glass-card shimmer p-5 sm:p-6"
  >
    <div className="flex items-start justify-between mb-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center`} style={{ background: `${color}15` }}>
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      {trend !== undefined && (
        <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg ${
          trend >= 0 ? 'text-success bg-success/10' : 'text-danger bg-danger/10'
        }`}>
          {trend >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {Math.abs(trend)}%
        </div>
      )}
    </div>
    <p className="text-2xl sm:text-3xl font-bold text-white mb-1">{value}</p>
    <p className="text-sm text-dark-300">{title}</p>
    {subtitle && <p className="text-xs text-dark-400 mt-1">{subtitle}</p>}
  </motion.div>
);

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card p-3 text-sm !border-accent-primary/20">
        <p className="font-semibold text-white">{payload[0].name}</p>
        <p className="text-accent-primary">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const { team, refreshTeam } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [analyticsRes] = await Promise.all([
        expenseAPI.getAnalytics(),
        refreshTeam()
      ]);
      setAnalytics(analyticsRes.data);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-accent-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const totalSpent = team?.totalSpent || 0;
  const budget = team?.budget || 0;
  const remaining = team?.remaining || 0;
  const percentUsed = team?.percentUsed || 0;

  const pieData = analytics?.categoryData?.map(c => ({
    name: c._id,
    value: c.total,
    count: c.count
  })) || [];

  const barData = analytics?.categoryData?.map(c => ({
    name: c._id.split(' ')[0],
    amount: c.total,
    fullName: c._id
  })) || [];

  const getProgressColor = () => {
    if (percentUsed >= 90) return '#ef4444';
    if (percentUsed >= 75) return '#f59e0b';
    return '#6366f1';
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Budget"
          value={formatCurrency(budget)}
          subtitle={`${team?.members?.length || 1} team members`}
          icon={Wallet}
          color="#6366f1"
          delay={0}
        />
        <StatCard
          title="Total Spent"
          value={formatCurrency(totalSpent)}
          subtitle={`${analytics?.categoryData?.reduce((s, c) => s + c.count, 0) || 0} transactions`}
          icon={TrendingUp}
          color="#f97316"
          delay={0.1}
        />
        <StatCard
          title="Remaining"
          value={formatCurrency(remaining)}
          subtitle={remaining < 0 ? 'Over budget!' : 'Available to spend'}
          icon={remaining < 0 ? TrendingDown : DollarSign}
          color={remaining < 0 ? '#ef4444' : '#10b981'}
          delay={0.2}
        />
        <StatCard
          title="Budget Used"
          value={`${percentUsed}%`}
          subtitle={percentUsed >= 90 ? '⚠️ Budget nearly exhausted' : 'Of total budget'}
          icon={Activity}
          color={getProgressColor()}
          delay={0.3}
        />
      </div>

      {/* Budget Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="glass-card p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Budget Overview</h3>
          <span className="text-sm font-medium" style={{ color: getProgressColor() }}>
            {percentUsed}% used
          </span>
        </div>
        <div className="progress-bar-container">
          <div
            className="progress-bar-fill"
            style={{
              width: `${Math.min(percentUsed, 100)}%`,
              background: `linear-gradient(90deg, ${getProgressColor()}, ${getProgressColor()}cc)`
            }}
          ></div>
        </div>
        <div className="flex justify-between mt-3 text-sm">
          <span className="text-dark-300">Spent: <span className="text-white font-medium">{formatCurrency(totalSpent)}</span></span>
          <span className="text-dark-300">Budget: <span className="text-white font-medium">{formatCurrency(budget)}</span></span>
        </div>
      </motion.div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <PieIcon className="w-5 h-5 text-accent-primary" />
            <h3 className="text-lg font-semibold text-white">Spending by Category</h3>
          </div>
          {pieData.length > 0 ? (
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, idx) => (
                      <Cell key={idx} fill={getCategoryInfo(entry.name).color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-2 justify-center sm:flex-col sm:gap-2">
                {pieData.slice(0, 6).map((entry, idx) => {
                  const cat = getCategoryInfo(entry.name);
                  return (
                    <div key={idx} className="flex items-center gap-2 text-xs">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }}></div>
                      <span className="text-dark-200 truncate max-w-[120px]">{entry.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-dark-400">
              <PieIcon className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-sm">No expenses yet</p>
            </div>
          )}
        </motion.div>

        {/* Bar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <Activity className="w-5 h-5 text-accent-secondary" />
            <h3 className="text-lg font-semibold text-white">Category Comparison</h3>
          </div>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke="#24243a" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#5a5a7a', fontSize: 11 }}
                  axisLine={{ stroke: '#24243a' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#5a5a7a', fontSize: 11 }}
                  axisLine={{ stroke: '#24243a' }}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={40}>
                  {barData.map((entry, idx) => (
                    <Cell key={idx} fill={getCategoryInfo(entry.fullName).color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-dark-400">
              <Activity className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-sm">No data available</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent Expenses */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.7 }}
        className="glass-card p-6"
      >
        <h3 className="text-lg font-semibold text-white mb-4">Recent Expenses</h3>
        {analytics?.recentExpenses?.length > 0 ? (
          <div className="space-y-3">
            {analytics.recentExpenses.map((exp) => {
              const cat = getCategoryInfo(exp.category);
              return (
                <div key={exp._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-dark-700/30 transition-colors">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: cat.bg }}>
                    {cat.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{exp.description}</p>
                    <p className="text-xs text-dark-300">
                      {exp.addedBy?.name} · {formatDate(exp.date)}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-semibold text-white">{formatCurrency(exp.amount)}</p>
                    <p className="text-xs font-medium" style={{ color: cat.color }}>{exp.category}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-dark-400 text-sm text-center py-8">No expenses recorded yet. Add your first expense!</p>
        )}
      </motion.div>

      {/* Top Spenders */}
      {analytics?.topSpenders?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Top Spenders</h3>
          <div className="space-y-3">
            {analytics.topSpenders.map((s, idx) => (
              <div key={s._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-dark-700/30 transition-colors">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  idx === 0 ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white' :
                  idx === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-500 text-white' :
                  idx === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-white' :
                  'bg-dark-600 text-dark-200'
                }`}>
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">{s.name}</p>
                  <p className="text-xs text-dark-300">{s.count} expense{s.count !== 1 ? 's' : ''}</p>
                </div>
                <p className="text-sm font-semibold text-white">{formatCurrency(s.total)}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
