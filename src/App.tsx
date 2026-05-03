import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import AIIntake from './components/AIIntake';
import PatientRegistry from './components/PatientRegistry';
import Login from './pages/Login';
import Register from './pages/Register';
import Settings from './pages/Settings';
import { useAuth } from './context/AuthContext';
import { useTranslation } from 'react-i18next';
import TriageBadge from './components/TriageBadge';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="w-10 h-10 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }
  
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function MainLayout() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('dashboard');
  const { logout, user } = useAuth();

  const getTitle = () => {
    switch (activeTab) {
      case 'dashboard': return t('system_overview');
      case 'patients': return t('patient_registry');
      case 'intake': return t('emergency_ai_intake');
      case 'settings': return t('settings');
      default: return 'MedChain OS';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="pl-64 pt-16 min-h-screen">
        <Header title={getTitle()} />
        
        <div className="p-8 max-w-[1600px] mx-auto">
          {activeTab === 'dashboard' && <Dashboard />}
          
          {activeTab === 'intake' && <AIIntake />}
          
          {activeTab === 'settings' && <Settings />}

          {activeTab === 'patients' && <PatientRegistry />}

          {activeTab === 'handover' && (
            <div className="h-[60vh] flex flex-col items-center justify-center text-slate-500">
              <p className="text-lg font-bold">Shift Handover Module</p>
              <p className="text-xs uppercase tracking-widest mt-2 opacity-50">Coming Soon to MedChain OS</p>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="h-[60vh] flex flex-col items-center justify-center text-slate-500">
              <p className="text-lg font-bold">Health Metrics & Analytics</p>
              <p className="text-xs uppercase tracking-widest mt-2 opacity-50">Real-time Data Visualization Module</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/*" element={
        <ProtectedRoute>
          <MainLayout />
        </ProtectedRoute>
      } />
    </Routes>
  );
}
