import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { parseISO, format } from 'date-fns';
import { PlusCircle, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { householdId } = useAuth();
  const [household, setHousehold] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!householdId) return;

    fetchData();
  }, [householdId]);

  const fetchData = async () => {
    setLoading(true);
    // Fetch household name
    const { data: hData } = await supabase
      .from('households')
      .select('*')
      .eq('id', householdId)
      .single();
    
    if (hData) setHousehold(hData);

    // Fetch recent transactions
    const { data: tData } = await supabase
      .from('transactions')
      .select('*')
      .eq('household_id', householdId)
      .order('transaction_date', { ascending: false })
      .limit(10);
    
    if (tData) setTransactions(tData);
    
    setLoading(false);
  };

  if (loading) {
    return <div>Loading dashboard...</div>;
  }

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <header className="h-20 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Household Overview</h1>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-widest mt-0.5">{household?.name || 'Workspace'}</p>
        </div>
        <div className="flex items-center gap-4">
          <Button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm border-0">
            <PlusCircle className="mr-2 h-4 w-4" />
            Transaction
          </Button>
        </div>
      </header>

      {/* Stats Dashboard */}
      <div className="p-4 md:p-8 flex-1 overflow-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Monthly Spent</p>
            <p className="text-2xl font-bold text-slate-900">$0.00</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Remaining Budget</p>
            <p className="text-2xl font-bold text-slate-900">$0.00</p>
            <div className="w-full h-1.5 bg-slate-100 rounded-full mt-3">
              <div className="bg-emerald-500 h-full rounded-full" style={{ width: '0%' }}></div>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Essential Ratio</p>
            <p className="text-2xl font-bold text-slate-900">0%</p>
            <p className="text-[11px] text-slate-400 mt-2">Stable infrastructure costs</p>
          </div>
          <div className="bg-indigo-50 p-5 rounded-xl border border-indigo-100 shadow-sm relative group cursor-pointer transition-colors hover:bg-indigo-100">
            <Link to="/statements" className="absolute inset-0 z-10 rounded-xl"></Link>
            <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-1">Statements</p>
            <p className="text-2xl font-bold text-indigo-900">Upload</p>
            <p className="text-[11px] text-indigo-400 mt-2">Auto-sync from PDF</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Transaction Feed */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900">Recent Transactions</h2>
              <Link to="/transactions" className="text-xs font-bold text-indigo-600 hover:text-indigo-800">View all</Link>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Merchant</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-xs text-slate-500">
                        No transactions yet. Add one or upload a statement to get started.
                      </td>
                    </tr>
                  ) : (
                    transactions.map(t => (
                      <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs uppercase">
                              {t.merchant.substring(0, 2)}
                            </div>
                            <div>
                              <div className="text-xs font-bold text-slate-900">{t.merchant}</div>
                              <div className="text-[10px] uppercase text-slate-500 tracking-wider mt-0.5">{t.category}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-xs font-medium text-slate-500">
                          {format(parseISO(t.transaction_date), 'MMM d, yyyy')}
                        </td>
                        <td className="px-4 py-4 text-xs font-bold text-slate-900 text-right">
                          ${parseFloat(t.amount).toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
