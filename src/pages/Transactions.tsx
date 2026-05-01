import React from 'react';

export default function Transactions() {
  return (
    <div className="flex flex-col h-full bg-slate-50">
      <header className="h-20 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Transactions</h1>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-widest mt-0.5">View and manage all household transactions</p>
        </div>
      </header>

      <div className="p-4 md:p-8 flex-1 overflow-auto">
        <h2 className="text-sm font-bold text-slate-900 mb-4">All Transactions</h2>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="text-center py-8 text-slate-500 text-sm font-medium">
            Transactions will appear here.
          </div>
        </div>
      </div>
    </div>
  );
}
