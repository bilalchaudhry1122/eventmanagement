'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Logo from '@/components/Logo';
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';

const FEATURES = [
  'Real-time department progress tracking',
  'File attachments via cloud storage',
  'Role-based access — 5 department heads',
  'Publicly viewable read-only dashboard',
];

export default function LoginPage() {
  const { login }  = useAuth();
  const router     = useRouter();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try { await login(email, password); router.replace('/dashboard'); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex bg-[#f4f6fa]">

      {/* ── Left feature panel ────────────────────────────────── */}
      <div className="hidden lg:flex flex-col w-[420px] xl:w-[480px] bg-[#0f1f4b] relative overflow-hidden shrink-0">
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)', backgroundSize: '48px 48px' }}/>
        {/* Glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"/>

        <div className="relative z-10 flex flex-col justify-between h-full p-10">
          {/* Top branding */}
          <div>
            <div className="flex items-center gap-3 mb-12">
              <Logo size={36} showText={false}/>
              <div>
                <p className="text-base font-extrabold text-white leading-none tracking-tight">PulseBoard</p>
                <p className="text-xs text-blue-300 leading-none mt-0.5 tracking-wide uppercase font-medium">Event Operations</p>
              </div>
            </div>

            <h1 className="text-3xl font-bold text-white leading-snug mb-4">
              One dashboard.<br/>
              Every department.
            </h1>
            <p className="text-blue-200 text-sm leading-relaxed mb-10">
              Centralised real-time updates for your marketing event — track progress, share files, and stay aligned across all teams.
            </p>

            <ul className="space-y-3.5">
              {FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm text-blue-100">
                  <CheckCircle2 size={16} className="text-blue-400 mt-0.5 shrink-0"/>
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Bottom testimonial-style quote */}
          <div className="border-t border-white/10 pt-8">
            <p className="text-sm text-blue-200 italic leading-relaxed">
              "All five departments, one source of truth."
            </p>
            <p className="text-xs text-blue-400 mt-2 font-medium">— Marketing Event Management Team</p>
          </div>
        </div>
      </div>

      {/* ── Right login panel ─────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-8 xl:p-12">
        <div className="w-full max-w-[400px] animate-slide-up">

          {/* Mobile logo */}
          <div className="lg:hidden mb-10">
            <Logo size={36}/>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-[22px] font-bold text-slate-900 tracking-tight">Sign in to PulseBoard</h2>
            <p className="text-slate-500 text-sm mt-1">Enter your credentials to continue</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} id="login-form" className="space-y-4">
            <div>
              <label className="label" htmlFor="email">Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"/>
                <input id="email" type="email" required autoComplete="email" className="input pl-10"
                  placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)}/>
              </div>
            </div>

            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"/>
                <input id="password" type={showPw ? 'text' : 'password'} required className="input pl-10 pr-10"
                  placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)}/>
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                  {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                <AlertCircle size={15} className="text-red-500 shrink-0"/>
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            <button type="submit" id="login-btn" disabled={loading}
              className="btn-primary w-full justify-center py-3 text-sm mt-1">
              {loading
                ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> Signing in…</>
                : <>Continue <ArrowRight size={15}/></>}
            </button>
          </form>

          {/* Footer note */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <p className="text-center text-xs text-slate-400">
              Only authorized department heads can sign in.
              <br/>
              Contact the administrator if you need access.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
