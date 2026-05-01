import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase';
import { User, Session } from '@supabase/supabase-js';

type AuthContextType = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  householdId: string | null;
  checkHousehold: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({ user: null, session: null, loading: true, householdId: null, checkHousehold: async () => {} });

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [householdId, setHouseholdId] = useState<string | null>(null);

  const checkHousehold = async () => {
    if (!user) {
      setHouseholdId(null);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('household_members')
        .select('household_id')
        .eq('user_id', user.id)
        .limit(1)
        .single();
      
      if (data && !error) {
        setHouseholdId(data.household_id);
      } else {
        setHouseholdId(null);
      }
    } catch (e) {
      console.error(e);
      setHouseholdId(null);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      checkHousehold();
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, session, loading, householdId, checkHousehold }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
