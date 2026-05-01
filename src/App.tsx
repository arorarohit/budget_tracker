/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import Login from './pages/Login';
import Setup from './pages/Setup';
import Layout from './pages/Layout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Statements from './pages/Statements';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { session, loading, householdId } = useAuth();
  
  if (loading) return null;
  if (!session) return <Navigate to="/login" replace />;
  if (householdId) return <Navigate to="/" replace />;
  
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/setup" element={
            <AuthGuard>
              <Setup />
            </AuthGuard>
          } />
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="statements" element={<Statements />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
