import Link from 'next/link';
import StatusBadge from './StatusBadge';
import { TrendingUp, Clock, CheckCircle2, AlertTriangle, XCircle, ArrowUpRight } from 'lucide-react';
import { format } from 'date-fns';

const D = {
  Groceries:{ emoji:'🛒', bar:'bg-emerald-500', header:'from-emerald-600 to-emerald-700', pill:'bg-emerald-100 text-emerald-800', label:'text-white'   },
  Cooking:  { emoji:'🍳', bar:'bg-orange-500',  header:'from-orange-500 to-orange-700',   pill:'bg-orange-100 text-orange-800',   label:'text-white'   },
  Marketing:{ emoji:'📢', bar:'bg-violet-600',  header:'from-violet-600 to-violet-700',   pill:'bg-violet-100 text-violet-800',   label:'text-white'   },
  Finance:  { emoji:'💰', bar:'bg-blue-600',    header:'from-blue-600 to-blue-800',       pill:'bg-blue-100 text-blue-800',       label:'text-white'   },
  Sales:    { emoji:'📈', bar:'bg-rose-500',    header:'from-rose-500 to-rose-700',       pill:'bg-rose-100 text-rose-800',       label:'text-white'   },
};

const STATUS_ROWS = [
  { key:'On Track',        Icon:CheckCircle2,  color:'text-emerald-600' },
  { key:'Completed',       Icon:CheckCircle2,  color:'text-blue-600'    },
  { key:'Delayed',         Icon:XCircle,       color:'text-red-500'     },
  { key:'Needs Attention', Icon:AlertTriangle, color:'text-amber-500'   },
];

export default function DepartmentCard({ department, total, statusCounts = {}, progressScore = 0, latestUpdate }) {
  const s = D[department] || D.Groceries;

  return (
    <Link href={`/department/${department}`} className="block group h-full">
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-[0_1px_4px_0_rgba(0,0,0,0.06)] hover:shadow-[0_8px_28px_0_rgba(29,78,216,0.12)] hover:-translate-y-1 hover:border-blue-200 transition-all duration-300 overflow-hidden h-full flex flex-col">

        {/* Coloured header */}
        <div className={`bg-gradient-to-br ${s.header} px-5 py-5 relative overflow-hidden`}>
          {/* Subtle texture */}
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, white 1.5px, transparent 1.5px)', backgroundSize: '20px 20px' }}/>
          <div className="relative z-10 flex items-start justify-between">
            <div>
              <span className="text-3xl mb-2 block">{s.emoji}</span>
              <h3 className="font-bold text-lg text-white leading-tight">{department}</h3>
              <span className={`inline-block mt-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full ${s.pill}`}>
                {total} update{total !== 1 ? 's' : ''}
              </span>
            </div>
            <ArrowUpRight size={18} className="text-white/50 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all mt-1"/>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 flex flex-col px-5 py-4 gap-4">

          {/* Progress */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5 uppercase tracking-wider">
                <TrendingUp size={11}/> Progress
              </span>
              <span className="text-sm font-bold text-slate-800">{progressScore}%</span>
            </div>
            <div className="progress-bar">
              <div className={`progress-fill ${s.bar}`} style={{ width:`${progressScore}%` }}/>
            </div>
          </div>

          {/* Status table */}
          <div className="divide-y divide-slate-50 border border-slate-100 rounded-xl overflow-hidden">
            {STATUS_ROWS.map(({ key, Icon, color }) => (
              <div key={key} className="flex items-center justify-between px-3 py-2 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-2">
                  <Icon size={13} className={color}/>
                  <span className="text-xs text-slate-600 font-medium">{key}</span>
                </div>
                <span className="text-xs font-bold text-slate-800 tabular-nums">
                  {statusCounts[key] || 0}
                </span>
              </div>
            ))}
          </div>

          {/* Latest update footer */}
          <div className="mt-auto pt-3 border-t border-slate-100">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-1.5">
              <Clock size={10}/> Latest
            </p>
            {latestUpdate
              ? <div>
                  <p className="text-sm font-semibold text-slate-800 truncate leading-snug mb-1">{latestUpdate.title}</p>
                  <p className="text-[11px] text-slate-600 line-clamp-5 mb-2 leading-relaxed whitespace-pre-wrap break-words">{latestUpdate.content}</p>
                  <div className="flex items-center justify-between mt-1">
                    <StatusBadge status={latestUpdate.status}/>
                    <span className="text-[10px] text-slate-400 font-medium">{format(new Date(latestUpdate.createdAt), 'MMM d, yyyy • h:mm a')}</span>
                  </div>
                </div>
              : <p className="text-xs text-slate-400 italic">Nothing posted yet</p>
            }
          </div>
        </div>
      </div>
    </Link>
  );
}
