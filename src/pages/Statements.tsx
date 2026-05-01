import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileUp, FileText, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { format } from 'date-fns';

export default function Statements() {
  const { session, householdId } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [statements, setStatements] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (householdId) {
      fetchStatements();
    }
  }, [householdId]);

  const fetchStatements = async () => {
    const { data } = await supabase
      .from('statements')
      .select('*')
      .eq('household_id', householdId)
      .order('created_at', { ascending: false });
    
    if (data) setStatements(data);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      
      if (!event.target.files || event.target.files.length === 0) {
        throw new Error('You must select a file to upload.');
      }

      const file = event.target.files[0];
      const today = new Date();
      const year = format(today, 'yyyy');
      const month = format(today, 'MM');
      const filePath = `${householdId}/${year}/${month}/${Date.now()}-${file.name}`;

      // 1. Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('statements')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 2. Insert record into statements table
      const { error: insertError } = await supabase
        .from('statements')
        .insert({
          household_id: householdId,
          uploaded_by: session?.user.id,
          storage_path: filePath,
          statement_month: format(today, 'yyyy-MM-01'), // approx
          bank_name: 'Bank',
          import_status: 'uploaded'
        });

      if (insertError) throw insertError;

      await fetchStatements();
    } catch (error: any) {
      alert(error.message || 'Error uploading statement');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <header className="h-20 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Statements</h1>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-widest mt-0.5">Upload and manage bank statements</p>
        </div>
        <div>
          <input 
            type="file" 
            accept="application/pdf" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
          />
          <Button disabled={uploading} onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm border-0">
            <FileUp className="mr-2 h-4 w-4" />
            {uploading ? 'Uploading...' : 'Upload PDF'}
          </Button>
        </div>
      </header>

      <div className="p-4 md:p-8 flex-1 overflow-auto">
        <h2 className="text-sm font-bold text-slate-900 mb-4">Recent Statements</h2>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {statements.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm font-medium">
              No statements uploaded yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {statements.map(stmt => (
                <div key={stmt.id} className="p-4 flex justify-between items-center hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center border border-indigo-100">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{stmt.storage_path.split('/').pop()}</div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                        {format(new Date(stmt.created_at), 'MMM d, yyyy h:mm a')}
                      </div>
                    </div>
                  </div>
                  <div>
                    {stmt.import_status === 'uploaded' && (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-700">
                        <Clock className="h-3 w-3" />
                        Processing
                      </span>
                    )}
                    {stmt.import_status === 'processed' && (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Processed
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
