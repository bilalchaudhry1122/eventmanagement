'use client';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import StatusBadge from './StatusBadge';
import { Trash2, Pencil, Paperclip, User, X, Check, ChevronDown, ChevronUp, FileText, Image, File } from 'lucide-react';
import { format } from 'date-fns';
import api from '@/lib/api';

const FILE_ICON = (t) => t?.includes('image') ? Image : t?.includes('pdf') ? FileText : File;

const DEPT_CONFIG = {
  Groceries:'border-l-emerald-500 bg-emerald-50/30',
  Cooking:  'border-l-orange-500 bg-orange-50/30',
  Marketing:'border-l-violet-500 bg-violet-50/30',
  Finance:  'border-l-blue-500 bg-blue-50/30',
  Sales:    'border-l-rose-500 bg-rose-50/30',
};

const STATUSES = ['On Track','Delayed','Completed','Needs Attention'];

export default function UpdateCard({ update, onDeleted, onUpdated, showDept = false, readOnly = false }) {
  const { user } = useAuth();
  const [editing,  setEditing]  = useState(false);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState('');
  const [form, setForm] = useState({ title: update.title, content: update.content, status: update.status });

  const canEdit = !readOnly && (user?.role === 'Admin' || update.authorId?._id === user?.id || update.authorId === user?.id);
  const accent  = DEPT_CONFIG[update.department] || 'border-l-slate-300';

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this update?')) return;
    try { await api.delete(`/api/updates/${update._id}`); onDeleted?.(update._id); }
    catch (e) { setError(e.message); }
  };

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      const { data } = await api.put(`/api/updates/${update._id}`, fd);
      onUpdated?.(data); setEditing(false);
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div className={`bg-white border border-slate-200 border-l-4 ${accent} rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden animate-fade-in`}>
      {/* Header */}
      <div className="px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            {editing
              ? <input className="input text-sm font-semibold mb-2" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})}/>
              : <h3 className="font-semibold text-slate-900 text-base leading-snug">{update.title}</h3>}

            <div className="flex flex-wrap items-center gap-2 mt-2">
              {showDept && (
                <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                  {update.department}
                </span>
              )}
              {editing
                ? <select className="input text-xs py-1 px-2 w-auto" value={form.status} onChange={(e) => setForm({...form, status: e.target.value})}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                : <StatusBadge status={update.status}/>}
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <User size={10}/>{update.authorId?.name || 'Unknown'}
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs text-slate-400">
                {format(new Date(update.createdAt), 'MMM d, yyyy • h:mm a')}
              </span>
              {update.attachments?.length > 0 && (
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Paperclip size={10}/> {update.attachments.length} file{update.attachments.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {canEdit && !editing && (
              <>
                <button onClick={() => setEditing(true)} className="btn-ghost text-slate-400 hover:text-indigo-600" title="Edit update"><Pencil size={14}/></button>
                <button onClick={handleDelete} className="btn-ghost text-slate-400 hover:text-red-600" title="Delete update"><Trash2 size={14}/></button>
              </>
            )}
            {editing && (
              <>
                <button onClick={handleSave} disabled={saving} className="btn-ghost text-emerald-600 hover:bg-emerald-50" title="Save"><Check size={14}/></button>
                <button onClick={() => { setEditing(false); setError(''); setForm({ title: update.title, content: update.content, status: update.status }); }} className="btn-ghost text-red-500 hover:bg-red-50" title="Cancel"><X size={14}/></button>
              </>
            )}
          </div>
        </div>

        {error && <p className="text-red-600 text-xs mt-2 bg-red-50 px-3 py-2 rounded-lg border border-red-100">{error}</p>}
      </div>

      {/* Content always visible */}
      <div className="border-t border-slate-100 px-5 py-4 space-y-4 bg-slate-50/50 animate-fade-in">
        {editing
          ? <textarea className="input min-h-[100px] resize-y text-sm" value={form.content} onChange={(e) => setForm({...form, content: e.target.value})}/>
          : <p className="text-slate-700 text-xs leading-relaxed whitespace-pre-wrap break-words">{update.content}</p>}

          {update.attachments?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Paperclip size={11}/> Attached Files
              </p>
              <div className="flex flex-wrap gap-2">
                {update.attachments.map((att, i) => {
                  const Icon = FILE_ICON(att.fileType);
                  return (
                    <a key={i} href={att.fileUrl} target="_blank" rel="noreferrer" download
                      className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 rounded-lg px-3 py-2 text-xs text-slate-700 font-medium transition-all shadow-sm max-w-[220px]">
                      <Icon size={13} className="text-indigo-500 shrink-0"/>
                      <span className="truncate">{att.fileName}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
    </div>
  );
}
