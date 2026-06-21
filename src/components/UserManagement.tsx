import React, { useState } from 'react';
import { Users, Plus, Trash2, Crown, UserCheck, Shield, X, AlertCircle, Mail, Lock, UserPlus } from 'lucide-react';
import { User, loadUsers, saveUsers } from '../auth';

interface UserManagementProps {
  currentUser: User;
}

const ROLE_CONFIG = {
  admin: {
    label: 'Admin',
    color: 'amber',
    icon: Crown,
    badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    dot: 'bg-amber-400'
  },
  employee: {
    label: 'Employee',
    color: 'blue',
    icon: UserCheck,
    badge: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    dot: 'bg-blue-400'
  }
};

const getInitials = (name: string) =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

export default function UserManagement({ currentUser }: UserManagementProps) {
  const [users, setUsers] = useState<User[]>(() => loadUsers());
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [addForm, setAddForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'employee' as 'admin' | 'employee'
  });
  const [addError, setAddError] = useState('');

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');

    if (!addForm.name.trim() || !addForm.email.trim() || !addForm.password.trim()) {
      setAddError('All fields are required.');
      return;
    }
    if (users.find(u => u.email.toLowerCase() === addForm.email.toLowerCase())) {
      setAddError('A user with this email already exists.');
      return;
    }
    if (addForm.password.length < 6) {
      setAddError('Password must be at least 6 characters.');
      return;
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name: addForm.name.trim(),
      email: addForm.email.trim().toLowerCase(),
      password: addForm.password,
      role: addForm.role,
      avatar: getInitials(addForm.name.trim())
    };

    const updated = [...users, newUser];
    saveUsers(updated);
    setUsers(updated);
    setAddForm({ name: '', email: '', password: '', role: 'employee' });
    setShowAddModal(false);
  };

  const handleDelete = (id: string) => {
    const updated = users.filter(u => u.id !== id);
    saveUsers(updated);
    setUsers(updated);
    setDeleteConfirmId(null);
  };

  return (
    <div className="space-y-6">
      {/* Section header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center">
            <Users className="w-4.5 h-4.5 text-violet-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">User Management</h2>
            <p className="text-xs text-slate-500 mt-0.5">{users.length} account{users.length !== 1 ? 's' : ''} configured</p>
          </div>
        </div>
        <button
          id="add-user-btn"
          onClick={() => { setShowAddModal(true); setAddError(''); }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-[0_0_15px_rgba(139,92,246,0.2)] hover:shadow-[0_0_20px_rgba(139,92,246,0.35)]"
        >
          <UserPlus className="w-4 h-4" />
          Add User
        </button>
      </div>

      {/* Users table */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-[1fr_1fr_120px_80px] text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 px-5 py-3 border-b border-slate-800/80">
          <span>User</span>
          <span>Email</span>
          <span>Role</span>
          <span className="text-right">Action</span>
        </div>

        <div className="divide-y divide-slate-800/40">
          {users.map(user => {
            const roleConf = ROLE_CONFIG[user.role];
            const RoleIcon = roleConf.icon;
            const isSelf = user.id === currentUser.id;
            const initials = user.avatar || getInitials(user.name);

            return (
              <div key={user.id} className="grid grid-cols-[1fr_1fr_120px_80px] items-center px-5 py-3.5 hover:bg-slate-800/30 transition-colors">
                {/* Name + Avatar */}
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-bold flex-shrink-0 ${
                    user.role === 'admin'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                  }`}>
                    {initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-semibold text-white">{user.name}</span>
                      {isSelf && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 font-mono">
                          You
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Email */}
                <span className="text-xs text-slate-400 font-mono truncate pr-3">{user.email}</span>

                {/* Role badge */}
                <div>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold font-mono ${roleConf.badge}`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${roleConf.dot}`} />
                    {roleConf.label}
                  </span>
                </div>

                {/* Delete */}
                <div className="flex justify-end">
                  {!isSelf ? (
                    deleteConfirmId === user.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="px-2 py-1 rounded-lg text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500/30 transition-colors"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-700 text-slate-400 hover:bg-slate-600 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirmId(user.id)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                        title="Remove user"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )
                  ) : (
                    <div className="w-7 h-7" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Info notice */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-800/40 border border-slate-700/40">
        <Shield className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-slate-500 leading-relaxed">
          <span className="text-amber-400 font-semibold">Admin</span> accounts can add/delete monitored IPs, URLs, and hardware devices, and manage user accounts.{' '}
          <span className="text-blue-400 font-semibold">Employee</span> accounts have read-only access to all monitoring dashboards.
        </p>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="relative z-10 w-full max-w-md bg-slate-900 border border-slate-700/60 rounded-2xl p-6 shadow-2xl">
            
            {/* Modal header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center">
                  <UserPlus className="w-4 h-4 text-violet-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Add New User</h3>
                  <p className="text-xs text-slate-500">Grant NOC dashboard access</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddUser} className="space-y-4">
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="block text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  value={addForm.name}
                  onChange={e => setAddForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Jane Doe"
                  className="w-full bg-slate-800/60 border border-slate-700/70 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/60 transition-all"
                />
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="block text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    value={addForm.email}
                    onChange={e => setAddForm(p => ({ ...p, email: e.target.value }))}
                    placeholder="jane@officenoc.net"
                    className="w-full bg-slate-800/60 border border-slate-700/70 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/60 transition-all"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="block text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    value={addForm.password}
                    onChange={e => setAddForm(p => ({ ...p, password: e.target.value }))}
                    placeholder="Min. 6 characters"
                    className="w-full bg-slate-800/60 border border-slate-700/70 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/60 transition-all"
                  />
                </div>
              </div>

              {/* Role selector */}
              <div className="space-y-1.5">
                <label className="block text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">Role</label>
                <div className="grid grid-cols-2 gap-3">
                  {(['employee', 'admin'] as const).map(r => {
                    const conf = ROLE_CONFIG[r];
                    const RIcon = conf.icon;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setAddForm(p => ({ ...p, role: r }))}
                        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border transition-all text-left ${
                          addForm.role === r
                            ? r === 'admin'
                              ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                              : 'bg-blue-500/15 border-blue-500/40 text-blue-300'
                            : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        <RIcon className="w-4 h-4" />
                        <span className="text-sm font-semibold capitalize">{conf.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Error */}
              {addError && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {addError}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-700 text-slate-400 text-sm font-semibold hover:bg-slate-800 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="add-user-submit-btn"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-bold transition-all shadow-[0_0_15px_rgba(139,92,246,0.2)]"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
