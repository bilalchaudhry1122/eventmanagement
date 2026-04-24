'use client';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, loading, isAdmin } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated)       router.replace('/login');
      else if (adminOnly && !isAdmin) router.replace('/dashboard');
    }
  }, [isAuthenticated, loading, isAdmin, adminOnly, router]);

  if (loading || !isAuthenticated) return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50">
      <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (adminOnly && !isAdmin) return null;
  return children;
}
