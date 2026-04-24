'use client';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import { ShieldCheck, UserPlus, Trash2, X, AlertCircle, CheckCircle2, Users } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const ROLES = ['Admin','Head_Groceries','Head_Cooking','Head_Marketing','Head_Finance','Head_Sales'];

const ROLE_CONFIG = {
  Admin:          'bg-indigo-50 text-indigo-700 border-indigo-200',
  Head_Groceries: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Head_Cooking:   'bg-orange-50 text-orange-700 border-orange-200',
  Head_Marketing: 'bg-violet-50 text-violet-700 border-violet-200',
  Head_Finance:   'bg-blue-50 text-blue-700 border-blue-200',
  Head_Sales:     'bg-rose-50 text-rose-700 border-rose-200',
};

const AVATAR_BG = {
  Admin:'bg-indigo-600', Head_Groceries:'bg-emerald-600', Head_Cooking:'bg-orange-500',
  Head_Marketing:'bg-violet-600', Head_Finance:'bg-blue-600', Head_Sales:'bg-rose-600',
};

const EMPTY = { name:'', email:'', password:'', role:'Head_Groceries' };

export default function AdminUsersPage() {
  return <ProtectedRoute adminOnly><AdminContent/></ProtectedRoute>;
}

function AdminContent() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form,     setForm]     = useState(EMPTY);
  const [creating, setCreating] = useState(false);
  const [formErr,  setFormErr]  = useState('');
  const [formOk,   setFormOk]   = useState('');

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => api.get('/api/users').then((r) => r.data),
  });

  const handleCreate = async (e) => {
    e.preventDefault(); setFormErr(''); setFormOk(''); setCreating(true);
    try {
      await api.post('/api/users', form);
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      setForm(EMPTY); setShowForm(false);
      setFormOk('User created successfully.'); setTimeout(() => setFormOk(''), 4000);
    } catch (err) { setFormErr(err.message); }
    finally { setCreating(false); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try { await api.delete(`/api/users/${id}`); qc.setQueryData(['admin-users'], (p) => p?.filter((u) => u._id !== id)); }
    catch (err) { alert(err.message); }
  };

  return (
    <div className="min-h-screen bg-slate-50"><Navbar/>
      <main className="page-section">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 animate-fade-in">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100 uppercase tracking-wider">
                Admin Only
              </span>
            </div>
            <h1 className="page-title flex items-center gap-2"><Users size={22} className="text-slate-600"/> User Management</h1>
            <p className="page-subtitle">Create and manage department heads and admin accounts.</p>
          </div>
          <button id="add-user-btn" onClick={() => { setShowForm(!showForm); setFormErr(''); }}
            className={showForm ? 'btn-secondary text-sm' : 'btn-primary text-sm'}>
            {showForm ? <><X size={15}/> Cancel</> : <><UserPlus size={15}/> Add New User</>}
          </button>
        </div>

        {/* Success message */}
        {formOk && (
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mb-6 animate-fade-in">
            <CheckCircle2 size={15} className="text-emerald-600"/><p className="text-emerald-700 text-sm font-medium">{formOk}</p>
          </div>
        )}

        {/* Create user form */}
        {showForm && (
          <form onSubmit={handleCreate} id="create-user-form" className="card p-6 mb-8 animate-slide-up space-y-5">
            <div className="flex items-center gap-2 mb-1">
              <UserPlus size={16} className="text-indigo-600"/>
              <h2 className="text-base font-bold text-slate-900">New User Details</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor="new-name">Full Name</label>
                <input id="new-name" type="text" className="input" placeholder="Jane Doe" required
                  value={form.name} onChange={(e) => setForm({...form, name: e.target.value})}/>
              </div>
              <div>
                <label className="label" htmlFor="new-email">Email Address</label>
                <input id="new-email" type="email" className="input" placeholder="jane@portal.com" required
                  value={form.email} onChange={(e) => setForm({...form, email: e.target.value})}/>
              </div>
              <div>
                <label className="label" htmlFor="new-password">Password</label>
                <input id="new-password" type="password" className="input" placeholder="Minimum 6 characters" required
                  value={form.password} onChange={(e) => setForm({...form, password: e.target.value})}/>
              </div>
              <div>
                <label className="label" htmlFor="new-role">Role</label>
                <select id="new-role" className="input" value={form.role} onChange={(e) => setForm({...form, role: e.target.value})}>
                  {ROLES.map((r) => <option key={r}>{r}</option>)}
                </select>
              </div>
            </div>
            {formErr && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                <AlertCircle size={14} className="text-red-500"/><p className="text-red-700 text-sm">{formErr}</p>
              </div>
            )}
            <div className="flex gap-3">
              <button type="submit" id="create-user-submit" disabled={creating} className="btn-primary text-sm py-2.5">
                {creating ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> : <UserPlus size={15}/>}
                {creating ? 'Creating…' : 'Create User'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setFormErr(''); }} className="btn-secondary text-sm">Cancel</button>
            </div>
          </form>
        )}

        {/* Users table */}
        {isLoading ? <LoadingSpinner text="Loading users…"/> : (
          <div className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <ShieldCheck size={15} className="text-indigo-500"/> All Users
              </h2>
              <span className="text-xs text-slate-400 bg-slate-100 px-2.5 py-0.5 rounded-full">{users.length} accounts</span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Joined</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white ${AVATAR_BG[u.role] || 'bg-slate-500'}`}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-slate-800">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 hidden sm:table-cell">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${ROLE_CONFIG[u.role] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                        {u.role.replace('Head_', 'Head of ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400 text-xs hidden md:table-cell">
                      {formatDistanceToNow(new Date(u.createdAt), { addSuffix: true })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleDelete(u._id, u.name)}
                        className="opacity-0 group-hover:opacity-100 p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"
                        title="Delete user">
                        <Trash2 size={14}/>
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-12 text-slate-400 text-sm">No users found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
