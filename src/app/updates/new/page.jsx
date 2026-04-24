'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import FileDropzone from '@/components/FileDropzone';
import { useAuth } from '@/context/AuthContext';
import { PlusCircle, ArrowLeft, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import Link from 'next/link';

const DEPARTMENTS = ['Groceries','Cooking','Marketing','Finance','Sales'];
const STATUSES    = ['On Track','Delayed','Completed','Needs Attention'];
const STATUS_CONFIG = {
  'On Track':       'border-emerald-400 text-emerald-700 bg-emerald-50',
  'Completed':      'border-blue-400 text-blue-700 bg-blue-50',
  'Delayed':        'border-red-400 text-red-700 bg-red-50',
  'Needs Attention':'border-amber-400 text-amber-700 bg-amber-50',
};
const STATUS_DESC = {
  'On Track':        'Everything is going as planned',
  'Completed':       'This task or milestone is done',
  'Delayed':         'Falling behind schedule',
  'Needs Attention': 'Requires immediate review',
};

export default function NewUpdatePage() {
  return <ProtectedRoute><Suspense fallback={<div className="min-h-screen bg-slate-50"><Navbar/></div>}><NewUpdateContent/></Suspense></ProtectedRoute>;
}

function NewUpdateContent() {
  const { user }     = useAuth();
  const router       = useRouter();
  const searchParams = useSearchParams();
  const qc           = useQueryClient();

  const defaultDept = searchParams.get('department') || (user?.department && DEPARTMENTS.includes(user.department) ? user.department : DEPARTMENTS[0]);
  const [form, setForm] = useState({
    title:'', content:'', status:'On Track',
    department: user?.role === 'Admin' ? defaultDept : (user?.department || defaultDept),
  });
  const [files,   setFiles]   = useState([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState(false);

  const canChooseDept = user?.role === 'Admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) { setError('Title and content are required.'); return; }
    setLoading(true); setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v]) => fd.append(k, v));
      files.forEach((f) => fd.append('files', f));
      await api.post('/api/updates', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      qc.invalidateQueries({ queryKey: ['updates', form.department] });
      setSuccess(true);
      setTimeout(() => router.replace(`/department/${form.department}`), 1800);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  if (success) return (
    <div className="min-h-screen bg-slate-50"><Navbar/>
      <main className="page-section max-w-2xl mx-auto">
        <div className="card p-12 text-center animate-fade-in">
          <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 size={32} className="text-emerald-600"/>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Update Posted Successfully!</h2>
          <p className="text-slate-500 text-sm">Redirecting to the {form.department} department page…</p>
        </div>
      </main>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50"><Navbar/>
      <main className="page-section max-w-2xl mx-auto">
        <div className="mb-6 animate-fade-in">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 text-sm transition-colors mb-4">
            <ArrowLeft size={14}/> Back to Dashboard
          </Link>
          <h1 className="page-title">Post New Update</h1>
          <p className="page-subtitle">Share your department's latest progress with all stakeholders.</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-8 space-y-6 animate-slide-up" id="new-update-form">

          {/* Department */}
          <div>
            <label className="label" htmlFor="department">Department</label>
            <select id="department" className="input" disabled={!canChooseDept}
              value={form.department} onChange={(e) => setForm({...form, department: e.target.value})}>
              {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
            </select>
            {!canChooseDept && (
              <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1.5">
                <Info size={11}/> You can only post updates for the <strong>{user?.department}</strong> department.
              </p>
            )}
          </div>

          {/* Title */}
          <div>
            <label className="label" htmlFor="title">Update Title <span className="text-red-500">*</span></label>
            <input id="title" type="text" className="input" placeholder="e.g. Weekly inventory check completed"
              value={form.title} onChange={(e) => setForm({...form, title: e.target.value})}/>
            <p className="text-xs text-slate-400 mt-1.5">Write a short, clear title for this update.</p>
          </div>

          {/* Status */}
          <div>
            <label className="label">Current Status</label>
            <div className="grid grid-cols-2 gap-2">
              {STATUSES.map((s) => (
                <button key={s} type="button" onClick={() => setForm({...form, status: s})}
                  className={`text-left px-4 py-3 rounded-xl border-2 transition-all
                    ${form.status === s ? STATUS_CONFIG[s] + ' border-current' : 'border-slate-200 text-slate-600 hover:border-slate-300 bg-white'}`}>
                  <p className="text-xs font-bold">{s}</p>
                  <p className="text-xs opacity-70 mt-0.5">{STATUS_DESC[s]}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div>
            <label className="label" htmlFor="content">Update Details <span className="text-red-500">*</span></label>
            <textarea id="content" rows={5} className="input resize-y"
              placeholder="Describe what has been done, any challenges, or next steps…"
              value={form.content} onChange={(e) => setForm({...form, content: e.target.value})}/>
          </div>

          {/* Files */}
          <div>
            <label className="label">Attach Files <span className="text-slate-400 normal-case font-normal">(optional)</span></label>
            <FileDropzone files={files} setFiles={setFiles}/>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              <AlertCircle size={15} className="text-red-500 shrink-0"/>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <div className="flex gap-3 pt-2 border-t border-slate-100">
            <button type="submit" id="submit-update" disabled={loading} className="btn-primary flex-1 justify-center py-3 text-sm">
              {loading
                ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> Posting update…</>
                : <><PlusCircle size={16}/> Post Update</>}
            </button>
            <Link href="/dashboard" className="btn-secondary text-sm px-6">Cancel</Link>
          </div>
        </form>
      </main>
    </div>
  );
}
