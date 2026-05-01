import React from 'react';
import { useAuth } from '@/lib/auth';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { LogOut, Home, Receipt, LayoutDashboard, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function Layout() {
  const { session, loading, householdId } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (!householdId) {
    return <Navigate to="/setup" replace />;
  }

  const isCurrent = (path: string) => location.pathname === path;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 font-sans md:flex-row">
      <aside className="w-full bg-slate-900 flex flex-col border-b border-slate-800 md:w-64 md:border-b-0 md:border-r">
        <div className="p-6">
          <div className="flex items-center gap-3 text-emerald-400 font-bold text-xl tracking-tight">
            <div className="w-8 h-8 bg-emerald-500 rounded flex items-center justify-center text-slate-900">
              <LayoutDashboard className="h-5 w-5" />
            </div>
            <span>Family Budget</span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          <Link 
            to="/" 
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
              isCurrent('/') ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
            )}
          >
            <Home className="h-[18px] w-[18px]" />
            <span className="text-sm font-medium">Overview</span>
          </Link>
          <Link 
            to="/transactions" 
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
              isCurrent('/transactions') ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
            )}
          >
            <Receipt className="h-[18px] w-[18px]" />
            <span className="text-sm font-medium">Transactions</span>
          </Link>
          <Link 
            to="/statements" 
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
              isCurrent('/statements') ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
            )}
          >
            <FileText className="h-[18px] w-[18px]" />
            <span className="text-sm font-medium">Statements</span>
          </Link>
        </nav>
        
        <div className="p-4 mt-auto border-t border-slate-800">
          <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/50 border border-slate-700">
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold text-white">
              {session.user.email?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-bold text-white leading-tight truncate">{session.user.email}</p>
              <button 
                onClick={() => supabase.auth.signOut()}
                className="text-[10px] text-slate-400 hover:text-slate-300 uppercase tracking-wider flex items-center gap-1 mt-0.5"
              >
                <LogOut className="h-3 w-3" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      </aside>
      
      <main className="flex-1 flex flex-col min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
