import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { expenseAPI } from '../services/api';
import { motion } from 'framer-motion';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line, Area, AreaChart
} from 'recharts';
import { TrendingUp, PieChart as PieIcon, BarChart3, Activity, Users } from 'lucide-react';
import { getCategoryInfo, formatCurrency, CHART_COLORS, getMonthName } from '../utils/constants';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card p-3 text-sm !border-accent-primary/20">
        <p className="font-semibold text-white mb-1">{label || payload[0].name}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color || '#6366f1' }}>
            {p.name}: {formatCurrency(p.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  const { team } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const { data } = await expenseAPI.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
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

  const pieData = analytics?.categoryData?.map(c => ({
    name: c._id,
    value: c.total,
    count: c.count
  })) || [];

  const barData = analytics?.categoryData?.map(c => ({
    name: c._id.length > 10 ? c._id.split(' ')[0] : c._id,
    amount: c.total,
    count: c.count,
    fullName: c._id
  })) || [];

  const monthlyData = analytics?.monthlyData?.map(m => ({
    name: `${getMonthName(m._id.month)} ${m._id.year}`,
    amount: m.total,
    count: m.count,
    month: getMonthName(m._id.month)
  })) || [];

  const dailyData = analytics?.dailyData?.map(d => ({
    name: `${getMonthName(d._id.month)} ${d._id.day}`,
    amount: d.total,
    count: d.count
  })) || [];

  const totalSpent = pieData.reduce((sum, c) => sum + c.value, 0);
  const avgPerCategory = pieData.length > 0 ? totalSpent / pieData.length : 0;
  const topCategory = pieData.length > 0 ? pieData[0] : null;

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Categories Used',
            value: pieData.length,
            icon: PieIcon,
            color: '#6366f1'
          },
          {
            label: 'Avg. per Category',
            value: formatCurrency(avgPerCategory),
            icon: BarChart3,
            color: '#8b5cf6'
          },
          {
            label: 'Top Category',
            value: topCategory ? topCategory.name : 'N/A',
            icon: TrendingUp,
            color: '#f97316'
          },
          {
            label: 'Monthly Avg.',
            value: formatCurrency(monthlyData.length > 0 ? monthlyData.reduce((s, m) => s + m.amount, 0) / monthlyData.length : 0),
            icon: Activity,
            color: '#10b981'
          }
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="glass-card p-5"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${stat.color}15` }}>
                  <Icon className="w-5 h-5" style={{ color: stat.color }} />
                </div>
              </div>
              <p className="text-xl font-bold text-white truncate">{stat.value}</p>
              <p className="text-xs text-dark-300 mt-1">{stat.label}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart - Category Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <PieIcon className="w-5 h-5 text-accent-primary" />
            <h3 className="text-lg font-semibold text-white">Category Distribution</h3>
          </div>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={110}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, idx) => (
                      <Cell key={idx} fill={getCategoryInfo(entry.name).color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {pieData.map((entry, idx) => {
                  const cat = getCategoryInfo(entry.name);
                  const pct = totalSpent > 0 ? ((entry.value / totalSpent) * 100).toFixed(1) : 0;
                  return (
                    <div key={idx} className="flex items-center gap-2 p-2 rounded-lg hover:bg-dark-700/30 transition-colors">
                      <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }}></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-white truncate">{entry.name}</p>
                        <p className="text-[10px] text-dark-400">{pct}% · {formatCurrency(entry.value)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-dark-400">
              <PieIcon className="w-16 h-16 mb-3 opacity-20" />
              <p className="text-sm">No data to display</p>
            </div>
          )}
        </motion.div>

        {/* Bar Chart - Category Comparison */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="w-5 h-5 text-accent-secondary" />
            <h3 className="text-lg font-semibold text-white">Category Comparison</h3>
          </div>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={380}>
              <BarChart data={barData} barCategoryGap="25%">
                <CartesianGrid strokeDasharray="3 3" stroke="#24243a" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#5a5a7a', fontSize: 11 }}
                  axisLine={{ stroke: '#24243a' }}
                  tickLine={false}
                  angle={-30}
                  textAnchor="end"
                  height={60}
                />
                <YAxis
                  tick={{ fill: '#5a5a7a', fontSize: 11 }}
                  axisLine={{ stroke: '#24243a' }}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={45}>
                  {barData.map((entry, idx) => (
                    <Cell key={idx} fill={getCategoryInfo(entry.fullName).color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-dark-400">
              <BarChart3 className="w-16 h-16 mb-3 opacity-20" />
              <p className="text-sm">No data to display</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Spending Over Time */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-6"
      >
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-5 h-5 text-success" />
          <h3 className="text-lg font-semibold text-white">Spending Over Time</h3>
        </div>
        {(dailyData.length > 0 || monthlyData.length > 0) ? (
          <div className="space-y-8">
            {/* Monthly Trend */}
            {monthlyData.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-dark-200 mb-4">Monthly Trend</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={monthlyData}>
                    <defs>
                      <linearGradient id="gradientMonthly" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#24243a" />
                    <XAxis
                      dataKey="month"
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
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke="#6366f1"
                      strokeWidth={2.5}
                      fill="url(#gradientMonthly)"
                      dot={{ fill: '#6366f1', r: 4, strokeWidth: 2, stroke: '#1a1a24' }}
                      activeDot={{ r: 6, stroke: '#6366f1', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Daily Trend */}
            {dailyData.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-dark-200 mb-4">Daily Trend (Last 30 Days)</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={dailyData}>
                    <defs>
                      <linearGradient id="gradientDaily" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#24243a" />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#5a5a7a', fontSize: 10 }}
                      axisLine={{ stroke: '#24243a' }}
                      tickLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      tick={{ fill: '#5a5a7a', fontSize: 11 }}
                      axisLine={{ stroke: '#24243a' }}
                      tickLine={false}
                      tickFormatter={(v) => `$${v}`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      fill="url(#gradientDaily)"
                      dot={false}
                      activeDot={{ r: 5, stroke: '#8b5cf6', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-dark-400">
            <TrendingUp className="w-16 h-16 mb-3 opacity-20" />
            <p className="text-sm">Add expenses to see spending trends</p>
          </div>
        )}
      </motion.div>

      {/* Top Spenders */}
      {analytics?.topSpenders?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <Users className="w-5 h-5 text-info" />
            <h3 className="text-lg font-semibold text-white">Team Members Spending</h3>
          </div>
          <div className="space-y-4">
            {analytics.topSpenders.map((member, idx) => {
              const pct = totalSpent > 0 ? (member.total / totalSpent) * 100 : 0;
              return (
                <div key={member._id} className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                    idx === 0 ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white' :
                    idx === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-500 text-white' :
                    'bg-dark-600 text-dark-200'
                  }`}>
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-white">{member.name}</span>
                      <span className="text-sm font-semibold text-white">{formatCurrency(member.total)}</span>
                    </div>
                    <div className="progress-bar-container h-2">
                      <div
                        className="progress-bar-fill"
                        style={{
                          width: `${pct}%`,
                          background: `linear-gradient(90deg, ${CHART_COLORS[idx % CHART_COLORS.length]}, ${CHART_COLORS[idx % CHART_COLORS.length]}cc)`
                        }}
                      ></div>
                    </div>
                    <p className="text-[11px] text-dark-400 mt-1">{member.count} expense{member.count !== 1 ? 's' : ''} · {pct.toFixed(1)}% of total</p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
