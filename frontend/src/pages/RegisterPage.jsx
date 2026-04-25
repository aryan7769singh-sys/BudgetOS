import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Wallet, Mail, Lock, User, Eye, EyeOff, ArrowRight, Users, Hash } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [mode, setMode] = useState('create'); // 'create' or 'join'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [teamName, setTeamName] = useState('');
  const [teamBudget, setTeamBudget] = useState('10000');
  const [inviteCode, setInviteCode] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, joinTeam } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (mode === 'join' && !inviteCode) {
      toast.error('Please enter an invite code');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'create') {
        await register({ name, email, password, teamName: teamName || `${name}'s Team`, teamBudget: Number(teamBudget) || 10000 });
        toast.success('Team created successfully!');
      } else {
        await joinTeam({ name, email, password, inviteCode });
        toast.success('Joined team successfully!');
      }
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-dark-900 bg-mesh">
      {/* Left side */}
      <div className="hidden lg:flex flex-1 flex-col justify-center items-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-secondary/10 via-transparent to-accent-primary/5"></div>
        <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-accent-secondary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/3 left-1/4 w-80 h-80 bg-accent-primary/5 rounded-full blur-3xl"></div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 text-center max-w-md"
        >
          <div className="w-20 h-20 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-accent-secondary to-accent-primary flex items-center justify-center shadow-2xl shadow-accent-secondary/30">
            <Users className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-black mb-4 text-white">
            Start Tracking<br /><span className="gradient-text">Together</span>
          </h1>
          <p className="text-dark-200 text-lg leading-relaxed">
            Create a team workspace or join an existing one with an invite code. Everyone stays on budget.
          </p>
        </motion.div>
      </div>

      {/* Right side - form */}
      <div className="flex-1 lg:max-w-xl flex items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">BudgetOS</span>
          </div>

          <h2 className="text-3xl font-bold text-white mb-2">Get started</h2>
          <p className="text-dark-300 mb-6">Create a new team or join an existing one</p>

          {/* Mode toggle */}
          <div className="flex rounded-xl bg-dark-700 p-1 mb-6">
            {[
              { key: 'create', label: 'Create Team', icon: Users },
              { key: 'join', label: 'Join Team', icon: Hash }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setMode(key)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  mode === key
                    ? 'bg-accent-primary text-white shadow-lg'
                    : 'text-dark-300 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="John Doe"
                  className="input-field pl-11"
                  id="register-name"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="input-field pl-11"
                  id="register-email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="input-field pl-11 pr-11"
                  id="register-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-200 transition-colors"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'create' ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-dark-200 mb-2">Team Name</label>
                  <div className="relative">
                    <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                    <input
                      type="text"
                      value={teamName}
                      onChange={e => setTeamName(e.target.value)}
                      placeholder="My Awesome Team"
                      className="input-field pl-11"
                      id="register-team"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark-200 mb-2">Initial Budget ($)</label>
                  <div className="relative">
                    <Wallet className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                    <input
                      type="number"
                      value={teamBudget}
                      onChange={e => setTeamBudget(e.target.value)}
                      placeholder="10000"
                      className="input-field pl-11"
                      id="register-budget"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="block text-sm font-medium text-dark-200 mb-2">Invite Code</label>
                <div className="relative">
                  <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                  <input
                    type="text"
                    value={inviteCode}
                    onChange={e => setInviteCode(e.target.value.toUpperCase())}
                    placeholder="ABCDEF"
                    className="input-field pl-11 uppercase tracking-widest"
                    maxLength={6}
                    id="register-invite"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="glow-btn w-full flex items-center justify-center gap-2 py-3 text-sm mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
              id="register-submit"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  {mode === 'create' ? 'Create Team & Sign Up' : 'Join Team & Sign Up'}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-dark-300 text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-accent-primary hover:text-accent-tertiary font-semibold transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
