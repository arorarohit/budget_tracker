import React, { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Setup() {
  const { user, checkHousehold } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [householdName, setHouseholdName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleCreateHousehold = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setError(null);

    try {
      // 1. Ensure profile exists (it might not if triggered only via trigger, but doing so manually helps if no trigger is set)
      await supabase.from('profiles').upsert({ id: user.id, email: user.email });

      // 2. Create household
      const { data: household, error: householdError } = await supabase
        .from('households')
        .insert({ name: householdName, created_by: user.id })
        .select()
        .single();
      
      if (householdError) throw householdError;

      // 3. Add user as owner
      const { error: memberError } = await supabase
        .from('household_members')
        .insert({ household_id: household.id, user_id: user.id, role: 'owner' });

      if (memberError) throw memberError;

      await checkHousehold();
      navigate('/');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to create household.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-slate-50 p-4 font-sans text-slate-900">
      <div className="w-full max-w-md space-y-4">
        <Card className="shadow-sm border-slate-200">
          <CardHeader className="text-center pb-2 border-b-0 space-y-4">
            <div className="flex justify-center mb-2">
              <div className="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center text-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
              </div>
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight text-slate-900">Welcome to Kinship</CardTitle>
            <CardDescription className="text-sm font-medium text-slate-500">
              Create a new household workspace. Later, you can invite your partner or family members.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateHousehold} className="space-y-4 pt-4 text-left">
              <div className="space-y-2">
                <Label htmlFor="name" className="font-bold text-slate-700">Household Name</Label>
                <Input
                  id="name"
                  placeholder="e.g. Miller Family Workspace"
                  value={householdName}
                  onChange={(e) => setHouseholdName(e.target.value)}
                  required
                  className="border-slate-200 focus-visible:ring-indigo-500"
                />
              </div>
              
              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-900">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full h-11 text-base font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg" disabled={loading || !householdName.trim()}>
                {loading ? 'Creating workspace...' : 'Create Workspace'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="text-center">
          <Button variant="ghost" onClick={() => supabase.auth.signOut()} className="text-sm font-bold text-slate-400 hover:text-slate-600">
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}
