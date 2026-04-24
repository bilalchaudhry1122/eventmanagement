const STATUS_CONFIG = {
  'On Track':       { bg:'bg-emerald-50', text:'text-emerald-700', dot:'bg-emerald-500', border:'border-emerald-200' },
  'Completed':      { bg:'bg-blue-50',    text:'text-blue-700',    dot:'bg-blue-500',    border:'border-blue-200'    },
  'Delayed':        { bg:'bg-red-50',     text:'text-red-700',     dot:'bg-red-500',     border:'border-red-200'     },
  'Needs Attention':{ bg:'bg-amber-50',   text:'text-amber-700',   dot:'bg-amber-500',   border:'border-amber-200'   },
};

export default function StatusBadge({ status }) {
  const c = STATUS_CONFIG[status] || { bg:'bg-slate-50', text:'text-slate-600', dot:'bg-slate-400', border:'border-slate-200' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${c.bg} ${c.text} ${c.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`}/>{status}
    </span>
  );
}
