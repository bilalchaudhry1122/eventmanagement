'use client';
import { useParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import UpdateCard from '@/components/UpdateCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useAuth } from '@/context/AuthContext';
import { PlusCircle, Filter, LogIn, FileText } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

const VALID  = ['Groceries','Cooking','Marketing','Finance','Sales'];
const FILTER_OPTIONS = ['All','On Track','Delayed','Completed','Needs Attention'];
const S = {
  Groceries:{ icon:'🛒', accent:'text-emerald-700', border:'border-emerald-200', bg:'bg-emerald-50',  tag:'bg-emerald-100 text-emerald-700 border-emerald-200' },
  Cooking:  { icon:'🍳', accent:'text-orange-700',  border:'border-orange-200',  bg:'bg-orange-50',   tag:'bg-orange-100 text-orange-700 border-orange-200'   },
  Marketing:{ icon:'📢', accent:'text-violet-700',  border:'border-violet-200',  bg:'bg-violet-50',   tag:'bg-violet-100 text-violet-700 border-violet-200'   },
  Finance:  { icon:'💰', accent:'text-blue-700',    border:'border-blue-200',    bg:'bg-blue-50',     tag:'bg-blue-100 text-blue-700 border-blue-200'         },
  Sales:    { icon:'📈', accent:'text-rose-700',    border:'border-rose-200',    bg:'bg-rose-50',     tag:'bg-rose-100 text-rose-700 border-rose-200'         },
};

export default function DepartmentPage() {
  const { name } = useParams();
  const { user, isAuthenticated } = useAuth();
  const qc = useQueryClient();
  const [filter, setFilter] = useState('All');

  const dept  = VALID.find((d) => d.toLowerCase() === name?.toLowerCase()) || name;
  const style = S[dept] || S.Groceries;
  const valid = VALID.includes(dept);

  const { data: updates = [], isLoading, isError } = useQuery({
    queryKey: ['updates', dept],
    queryFn: () => api.get(`/api/updates/department/${dept}`).then((r) => r.data),
    enabled: valid,
  });

  if (!valid) return (
    <div className="min-h-screen bg-slate-50"><Navbar/>
      <div className="page-section text-center py-24">
        <p className="text-4xl mb-4">🤔</p>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Department Not Found</h1>
        <Link href="/dashboard" className="btn-primary mt-4 inline-flex">Back to Dashboard</Link>
      </div>
    </div>
  );

  // Access control: heads can only view their own department
  const isRestricted = isAuthenticated && user?.role !== 'Admin' && user?.department !== dept;

  if (isRestricted) return (
    <div className="min-h-screen bg-slate-50"><Navbar/>
      <div className="page-section text-center py-24">
        <p className="text-4xl mb-4">🔒</p>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Access Restricted</h1>
        <p className="text-slate-500 text-sm mb-4">You can only access your own department ({user?.department}).</p>
        <Link href={`/department/${user?.department}`} className="btn-primary mt-2 inline-flex">Go to {user?.department}</Link>
      </div>
    </div>
  );

  const filtered = filter === 'All' ? updates : updates.filter((u) => u.status === filter);
  const canPost  = isAuthenticated && (user?.role === 'Admin' || user?.department === dept);

  const onDeleted = (id) => qc.setQueryData(['updates', dept], (p) => p?.filter((u) => u._id !== id));
  const onUpdated = (up) => qc.setQueryData(['updates', dept], (p) => p?.map((u) => u._id === up._id ? up : u));

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar/>
      <main className="page-section">

        {/* Department hero */}
        <div className={`${style.bg} border ${style.border} rounded-2xl p-6 mb-8 animate-fade-in`}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="text-5xl">{style.icon}</div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${style.tag}`}>Department</span>
                </div>
                <h1 className={`text-2xl font-bold ${style.accent}`}>{dept}</h1>
                <p className="text-slate-500 text-sm mt-1">
                  {updates.length === 0
                    ? 'No updates posted yet'
                    : `${updates.length} update${updates.length !== 1 ? 's' : ''} · Click any card to expand`}
                </p>
              </div>
            </div>

            {canPost ? (
              <Link href={`/updates/new?department=${dept}`} id={`post-${dept}`} className="btn-primary shrink-0">
                <PlusCircle size={16}/> Post Update
              </Link>
            ) : !isAuthenticated ? (
              <Link href="/login" className="btn-secondary shrink-0 text-sm">
                <LogIn size={15}/> Sign in to post
              </Link>
            ) : null}
          </div>
        </div>

        {/* Filter bar */}
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 mr-1">
            <Filter size={12}/> Filter:
          </span>
          {FILTER_OPTIONS.map((s) => {
            const count = s === 'All' ? updates.length : updates.filter((u) => u.status === s).length;
            return (
              <button key={s} onClick={() => setFilter(s)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-all
                  ${filter === s
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'}`}>
                {s} <span className={`ml-1 ${filter === s ? 'text-indigo-200' : 'text-slate-400'}`}>({count})</span>
              </button>
            );
          })}
        </div>

        {isLoading && <LoadingSpinner text={`Loading ${dept} updates…`}/>}
        {isError   && <p className="text-red-600 text-center py-8 text-sm">Failed to load updates. Please refresh.</p>}

        {!isLoading && !isError && (
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="card p-12 text-center">
                <div className="w-14 h-14 bg-slate-100 rounded-2xl mx-auto flex items-center justify-center mb-4">
                  <FileText size={24} className="text-slate-400"/>
                </div>
                <p className="font-semibold text-slate-700 mb-1">No updates found</p>
                <p className="text-slate-400 text-sm mb-4">
                  {filter !== 'All' ? `No updates with "${filter}" status` : 'This department hasn\'t posted any updates yet'}
                </p>
                {canPost && (
                  <Link href={`/updates/new?department=${dept}`} className="btn-primary text-sm inline-flex mx-auto">
                    <PlusCircle size={15}/> Post the first update
                  </Link>
                )}
              </div>
            ) : (
              filtered.map((u) => (
                <UpdateCard key={u._id} update={u} onDeleted={onDeleted} onUpdated={onUpdated} readOnly={!isAuthenticated}/>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
