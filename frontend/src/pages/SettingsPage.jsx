import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { teamAPI } from '../services/api';
import { motion } from 'framer-motion';
import {
  Settings, Users, Wallet, Copy, Check, Crown, UserMinus, Shield
} from 'lucide-react';
import { formatCurrency } from '../utils/constants';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user, team, refreshTeam } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: team?.name || '',
    budget: team?.budget || 0,
    description: team?.description || ''
  });
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await teamAPI.updateTeam(team._id, {
        name: form.name,
        budget: Number(form.budget),
        description: form.description
      });
      toast.success('Team settings updated!');
      await refreshTeam();
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(team?.inviteCode || '');
    setCopied(true);
    toast.success('Invite code copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRemoveMember = async (userId, name) => {
    if (!confirm(`Remove ${name} from the team?`)) return;
    try {
      await teamAPI.removeMember(userId);
      toast.success(`${name} removed from team`);
      refreshTeam();
    } catch (err) {
      toast.error('Failed to remove member');
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Team Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-accent-primary" />
            <h3 className="text-lg font-semibold text-white">Team Settings</h3>
          </div>
          {isAdmin && !editing && (
            <button
              onClick={() => { setEditing(true); setForm({ name: team?.name || '', budget: team?.budget || 0, description: team?.description || '' }); }}
              className="text-sm text-accent-primary hover:text-accent-tertiary font-medium transition-colors"
            >
              Edit
            </button>
          )}
        </div>

        {editing ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">Team Name</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm({...form, name: e.target.value})}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">Total Budget ($)</label>
              <input
                type="number"
                value={form.budget}
                onChange={e => setForm({...form, budget: e.target.value})}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">Description</label>
              <textarea
                value={form.description}
                onChange={e => setForm({...form, description: e.target.value})}
                placeholder="Team description..."
                rows={3}
                className="input-field resize-none"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setEditing(false)}
                className="flex-1 py-3 rounded-xl text-sm font-medium text-dark-200 bg-dark-700 hover:bg-dark-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 glow-btn py-3 text-sm disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-dark-700/30">
              <div>
                <p className="text-xs text-dark-400 mb-1">Team Name</p>
                <p className="text-sm font-medium text-white">{team?.name}</p>
              </div>
              <Users className="w-5 h-5 text-dark-400" />
            </div>
            <div className="flex items-center justify-between p-4 rounded-xl bg-dark-700/30">
              <div>
                <p className="text-xs text-dark-400 mb-1">Budget</p>
                <p className="text-sm font-medium text-white">{formatCurrency(team?.budget || 0)}</p>
              </div>
              <Wallet className="w-5 h-5 text-dark-400" />
            </div>
            {team?.description && (
              <div className="p-4 rounded-xl bg-dark-700/30">
                <p className="text-xs text-dark-400 mb-1">Description</p>
                <p className="text-sm text-dark-200">{team.description}</p>
              </div>
            )}
          </div>
        )}
      </motion.div>

      {/* Invite Code */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-5 h-5 text-accent-secondary" />
          <h3 className="text-lg font-semibold text-white">Invite Code</h3>
        </div>
        <p className="text-sm text-dark-300 mb-4">Share this code with teammates to let them join your workspace.</p>
        <div className="flex items-center gap-3">
          <div className="flex-1 p-4 rounded-xl bg-dark-700 border border-dark-600/50 text-center">
            <p className="text-2xl font-bold text-accent-primary tracking-[0.3em] font-mono">
              {team?.inviteCode || '------'}
            </p>
          </div>
          <button
            onClick={handleCopyCode}
            className="p-4 rounded-xl bg-dark-700 hover:bg-dark-600 border border-dark-600/50 transition-all"
          >
            {copied ? <Check className="w-5 h-5 text-success" /> : <Copy className="w-5 h-5 text-dark-200" />}
          </button>
        </div>
      </motion.div>

      {/* Team Members */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-6"
      >
        <div className="flex items-center gap-2 mb-6">
          <Users className="w-5 h-5 text-info" />
          <h3 className="text-lg font-semibold text-white">Team Members</h3>
          <span className="ml-auto badge bg-dark-700 text-dark-200">
            {team?.members?.length || 0} members
          </span>
        </div>
        <div className="space-y-3">
          {team?.members?.map((member) => (
            <div key={member._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-dark-700/30 transition-colors">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                {member.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-white">{member.name}</p>
                  {member.role === 'admin' && (
                    <span className="flex items-center gap-1 text-[10px] text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full font-semibold">
                      <Crown className="w-3 h-3" /> Admin
                    </span>
                  )}
                </div>
                <p className="text-xs text-dark-400">{member.email}</p>
              </div>
              {isAdmin && member._id !== user?._id && member.role !== 'admin' && (
                <button
                  onClick={() => handleRemoveMember(member._id, member.name)}
                  className="p-2 rounded-lg text-dark-400 hover:text-danger hover:bg-danger/10 transition-all"
                  title="Remove member"
                >
                  <UserMinus className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Account Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-6"
      >
        <h3 className="text-lg font-semibold text-white mb-4">Your Account</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl bg-dark-700/30">
            <span className="text-sm text-dark-300">Name</span>
            <span className="text-sm font-medium text-white">{user?.name}</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-dark-700/30">
            <span className="text-sm text-dark-300">Email</span>
            <span className="text-sm font-medium text-white">{user?.email}</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-dark-700/30">
            <span className="text-sm text-dark-300">Role</span>
            <span className={`badge ${user?.role === 'admin' ? 'bg-amber-400/10 text-amber-400' : 'bg-info/10 text-info'}`}>
              {user?.role === 'admin' ? '👑 Admin' : '👤 Member'}
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
