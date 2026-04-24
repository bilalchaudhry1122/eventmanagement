'use client';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import DepartmentCard from '@/components/DepartmentCard';
import StatusBadge from '@/components/StatusBadge';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useAuth } from '@/context/AuthContext';
import { BarChart3, Activity, TrendingUp, FileText, LogIn, RefreshCw, Building2 } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: () => api.get('/api/dashboard/summary').then((r) => r.data),
    refetchInterval: 30_000,
  });

  return (
    <div className="min-h-screen bg-[#f4f6fa]">
      <Navbar/>

      {/* Page hero strip */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-widest mb-1">Live Dashboard</p>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {isAuthenticated ? `Welcome back, ${user?.name?.split(' ')[0]} 👋` : 'Event Operations Dashboard'}
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">
              Real-time progress across all 5 departments · auto-refreshes every 30 s
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button onClick={() => refetch()} disabled={isFetching} className="btn-secondary text-sm py-2 px-3.5">
              <RefreshCw size={13} className={isFetching ? 'animate-spin' : ''}/>
              {isFetching ? 'Refreshing…' : 'Refresh'}
            </button>
            {!isAuthenticated && (
              <Link href="/login" className="btn-primary text-sm py-2 px-4">
                <LogIn size={14}/> Sign In to Post
              </Link>
            )}
          </div>
        </div>
      </div>

      <main className="page-section">

        {isLoading && <LoadingSpinner text="Loading dashboard…"/>}
        {isError && (
          <div className="card p-10 text-center">
            <p className="font-semibold text-slate-700 mb-1">Failed to load dashboard</p>
            <p className="text-sm text-slate-400 mb-4">{error?.message}</p>
            <button onClick={() => refetch()} className="btn-secondary text-sm mx-auto">Try again</button>
          </div>
        )}

        {data && (() => {
          // Filter data for department heads
          const isHead = isAuthenticated && user?.role !== 'Admin';
          const visibleDepts = isHead
            ? data.departments.filter((d) => d.department === user?.department)
            : data.departments;
          const visibleActivity = isHead
            ? data.recentActivity.filter((a) => a.department === user?.department)
            : data.recentActivity;
          const visibleTotal = visibleDepts.reduce((s, d) => s + d.total, 0);

          return (
            <>
            {/* KPI row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 animate-slide-up">
              {[
                { icon:FileText,  label:'Total Updates',     value:visibleTotal,                                                                                       note: isHead ? `Posted in ${user?.department}` : 'Posted across all departments', color:'text-blue-700',    bg:'bg-blue-50',    border:'border-blue-100'   },
                { icon:Building2, label:'Active Departments', value: isHead ? (visibleDepts[0]?.total > 0 ? '1/1' : '0/1') : `${visibleDepts.filter(d=>d.total>0).length}/5`,                                                    note: isHead ? user?.department : 'Have submitted at least 1 update', color:'text-violet-700', bg:'bg-violet-50',  border:'border-violet-100' },
                { icon:TrendingUp,label:'Average Progress',   value:`${Math.round(visibleDepts.reduce((a,d)=>a+d.progressScore,0)/(visibleDepts.length||1))}%`,     note: isHead ? `${user?.department} progress` : 'Weighted score across all depts',  color:'text-emerald-700',bg:'bg-emerald-50', border:'border-emerald-100'},
                { icon:Activity,  label:'Recent Activities',  value:visibleActivity.length,                                                                              note:'Latest logged updates',             color:'text-amber-700',  bg:'bg-amber-50',   border:'border-amber-100'  },
              ].map(({ icon:Icon, label, value, note, color, bg, border }) => (
                <div key={label} className={`card p-5 border ${border}`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center shrink-0`}>
                      <Icon size={17} className={color}/>
                    </div>
                    <div>
                      <p className={`text-2xl font-extrabold ${color} tracking-tight`}>{value}</p>
                      <p className="text-xs font-semibold text-slate-700 leading-tight">{label}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{note}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Department cards */}
            <p className="section-label"><BarChart3 size={12}/> Department Status</p>
            <div className={`grid grid-cols-1 ${visibleDepts.length === 1 ? 'max-w-sm' : 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'} gap-5 mb-10`}>
              {visibleDepts.map((dept, i) => (
                <div key={dept.department} className="animate-slide-up" style={{ animationDelay:`${i*60}ms` }}>
                  <DepartmentCard {...dept}/>
                </div>
              ))}
            </div>

            {/* Activity feed */}
            <div>
              <p className="section-label"><Activity size={12}/> Recent Activity Feed</p>
              <div className="card overflow-hidden">
                <div className="divide-y divide-slate-50">
                  {visibleActivity.length === 0 ? (
                    <div className="text-center py-16 text-slate-400 text-sm">
                      <Activity size={28} className="mx-auto mb-3 text-slate-200"/>
                      No activity yet. Updates will appear here once departments start posting.
                    </div>
                  ) : visibleActivity.map((u) => (
                    <div key={u._id} className="flex items-start gap-4 px-6 py-4 hover:bg-slate-50/70 transition-colors">
                      <div className="w-2 h-2 rounded-full bg-blue-600 mt-2.5 shrink-0"/>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <Link href={`/department/${u.department}`}
                            className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full hover:bg-blue-100 transition-colors">
                            {u.department}
                          </Link>
                          <StatusBadge status={u.status}/>
                        </div>
                        <p className="text-sm font-semibold text-slate-800 truncate">{u.title}</p>
                        <p className="text-xs text-slate-600 mt-1 mb-2 leading-relaxed whitespace-pre-wrap line-clamp-5 break-words">{u.content}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          by <span className="font-medium text-slate-600">{u.authorId?.name || 'Unknown'}</span>
                          {' · '}{format(new Date(u.createdAt), 'MMM d, yyyy • h:mm a')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            </>
          );
        })()}
      </main>
    </div>
  );
}
