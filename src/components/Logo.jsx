// Inline SVG logo — no image dependency, scales perfectly
export default function Logo({ size = 36, showText = true }) {
  return (
    <div className="flex items-center gap-3">
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="logoGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1e3a8a"/>
            <stop offset="100%" stopColor="#1d4ed8"/>
          </linearGradient>
        </defs>
        {/* Background */}
        <rect width="40" height="40" rx="10" fill="url(#logoGrad)"/>
        {/* Bar 1 – short */}
        <rect x="7" y="25" width="6" height="9" rx="1.5" fill="white" opacity="0.55"/>
        {/* Bar 2 – medium */}
        <rect x="17" y="18" width="6" height="16" rx="1.5" fill="white" opacity="0.80"/>
        {/* Bar 3 – tall */}
        <rect x="27" y="10" width="6" height="24" rx="1.5" fill="white"/>
        {/* Gold target dot */}
        <circle cx="30" cy="8" r="3.5" fill="#f59e0b"/>
        {/* Trend arrow */}
        <path d="M5 28 L14 20 L22 23 L32 12" stroke="white" strokeWidth="1.5"
              strokeLinecap="round" strokeLinejoin="round" opacity="0.4"/>
      </svg>
      {showText && (
        <div>
          <p className="text-[15px] font-extrabold text-slate-900 leading-none tracking-tight">
            Pulse<span className="text-blue-700">Board</span>
          </p>
          <p className="text-[10px] font-medium text-slate-400 leading-none mt-0.5 tracking-wide uppercase">
            Event Operations
          </p>
        </div>
      )}
    </div>
  );
}
