'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { LayoutDashboard, PlusCircle, ShieldCheck, LogOut, LogIn, Menu, X, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import Logo from '@/components/Logo';

const DEPT_NAV = [
  { name:'Groceries', color:'hover:text-emerald-700', active:'text-emerald-700 bg-emerald-50' },
  { name:'Cooking',   color:'hover:text-orange-700',  active:'text-orange-700 bg-orange-50'   },
  { name:'Marketing', color:'hover:text-violet-700',  active:'text-violet-700 bg-violet-50'   },
  { name:'Finance',   color:'hover:text-blue-700',    active:'text-blue-700 bg-blue-50'       },
  { name:'Sales',     color:'hover:text-rose-700',    active:'text-rose-700 bg-rose-50'       },
];

export default function Navbar() {
  const { user, logout, isAdmin, isAuthenticated } = useAuth();
  const pathname = usePathname();
  const router   = useRouter();
  const [open,  setOpen]  = useState(false);
  const [depts, setDepts] = useState(false);

  // Filter departments: heads see only their own, admin & guests see all
  const visibleDepts = isAuthenticated && !isAdmin
    ? DEPT_NAV.filter((d) => d.name === user?.department)
    : DEPT_NAV;

  const handleLogout = () => { logout(); router.replace('/dashboard'); };
  const isActive = (href) => pathname === href || pathname.startsWith(href + '/');

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200/80 shadow-[0_1px_3px_0_rgba(0,0,0,0.04)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-15 py-2.5">

          {/* Logo */}
          <Link href="/dashboard" onClick={() => setOpen(false)}>
            <Logo size={34} showText={true}/>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-0.5 bg-slate-50 border border-slate-200 rounded-xl px-1.5 py-1.5">
            <Link href="/dashboard"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                ${isActive('/dashboard') && !DEPT_NAV.some(d=>isActive(`/department/${d.name}`))
                  ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-white/70'}`}>
              <LayoutDashboard size={14}/> Overview
            </Link>

            {/* Departments dropdown trigger */}
            <div className="relative">
              <button onClick={() => setDepts(!depts)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                  ${DEPT_NAV.some(d=>isActive(`/department/${d.name}`))
                    ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-white/70'}`}>
                Departments
                <ChevronDown size={13} className={`transition-transform ${depts ? 'rotate-180' : ''}`}/>
              </button>
              {depts && (
                <div className="absolute top-full left-0 mt-2 w-44 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 animate-fade-in z-50">
                  {visibleDepts.map((d) => (
                    <Link key={d.name} href={`/department/${d.name}`}
                      onClick={() => setDepts(false)}
                      className={`flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium transition-all
                        ${isActive(`/department/${d.name}`) ? d.active : `text-slate-600 ${d.color} hover:bg-slate-50`}`}>
                      {d.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-2.5">
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link href="/admin/users"
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all border
                      ${isActive('/admin/users')
                        ? 'text-blue-700 bg-blue-50 border-blue-200'
                        : 'text-slate-500 hover:text-slate-800 border-transparent hover:border-slate-200 hover:bg-slate-50'}`}>
                    <ShieldCheck size={14}/> Admin
                  </Link>
                )}
                <Link href="/updates/new" id="nav-new-update" className="btn-primary py-2">
                  <PlusCircle size={14}/> New Update
                </Link>
                <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white
                    bg-gradient-to-br from-blue-700 to-blue-900 shadow-sm`}>
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden lg:block">
                    <p className="text-xs font-semibold text-slate-800 leading-none">{user.name}</p>
                    <p className="text-[10px] text-slate-400 leading-none mt-0.5">
                      {user.role === 'Admin' ? 'Administrator' : `Head of ${user.department}`}
                    </p>
                  </div>
                  <button id="nav-logout" onClick={handleLogout}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all ml-1"
                    title="Sign out">
                    <LogOut size={15}/>
                  </button>
                </div>
              </>
            ) : (
              <Link href="/login" id="nav-login" className="btn-primary py-2">
                <LogIn size={14}/> Sign In
              </Link>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all"
            onClick={() => setOpen(!open)}>
            {open ? <X size={20}/> : <Menu size={20}/>}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-0.5 animate-fade-in shadow-lg">
          <Link href="/dashboard" onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50">
            <LayoutDashboard size={15} className="text-blue-700"/> Overview
          </Link>
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest px-3 pt-2 pb-1">Departments</p>
          {visibleDepts.map((d) => (
            <Link key={d.name} href={`/department/${d.name}`} onClick={() => setOpen(false)}
              className={`block px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                ${isActive(`/department/${d.name}`) ? d.active : `text-slate-600 ${d.color} hover:bg-slate-50`}`}>
              {d.name}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-100 mt-1 space-y-1">
            {isAuthenticated ? (
              <>
                <Link href="/updates/new" onClick={() => setOpen(false)} className="btn-primary w-full justify-center text-sm py-2.5">
                  <PlusCircle size={15}/> Post New Update
                </Link>
                {isAdmin && (
                  <Link href="/admin/users" onClick={() => setOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 rounded-xl">
                    <ShieldCheck size={15} className="text-blue-700"/> Manage Users
                  </Link>
                )}
                <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-all">
                  <LogOut size={15}/> Sign out — {user.name}
                </button>
              </>
            ) : (
              <Link href="/login" onClick={() => setOpen(false)} className="btn-primary w-full justify-center text-sm py-2.5">
                <LogIn size={15}/> Sign In
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Close dept dropdown on outside click */}
      {depts && <div className="fixed inset-0 z-40" onClick={() => setDepts(false)}/>}
    </nav>
  );
}
