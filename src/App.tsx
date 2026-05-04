import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import AIIntake from './components/AIIntake';
import PatientRegistry from './components/PatientRegistry';
import SAMUDashboard from './components/SAMUDashboard';
import AdminPanel from './components/AdminPanel';
import Login from './pages/Login';
import Register from './pages/Register';
import Settings from './pages/Settings';
import { useAuth } from './context/AuthContext';
import { useTranslation } from 'react-i18next';
import VoiceChatAgent from './components/VoiceChatAgent';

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
  const [searchQuery, setSearchQuery] = useState('');
  const { logout, user } = useAuth();

  const isSAMU = user?.role === 'samu';

  const getTitle = () => {
    if (isSAMU) return 'SAMU Emergency Link';
    switch (activeTab) {
      case 'dashboard': return t('system_overview');
      case 'patients': return t('patient_registry');
      case 'intake': return t('emergency_ai_intake');
      case 'settings': return t('settings');
      case 'admin': return 'Admin Panel';
      case 'clinical-ai': return 'Clinical AI Agent';
      default: return 'MedChain OS';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {!isSAMU && <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />}
      
      <main className={`${isSAMU ? 'pl-0' : 'pl-64'} pt-16 min-h-screen`}>
        <Header title={getTitle()} setActiveTab={setActiveTab} setSearchQuery={setSearchQuery} />
        
        <div className="p-8 max-w-[1600px] mx-auto">
          {isSAMU ? (
            <SAMUDashboard />
          ) : (
            <>
              {activeTab === 'dashboard' && <Dashboard />}
              {activeTab === 'intake' && <AIIntake />}
              {activeTab === 'settings' && <Settings />}
              {activeTab === 'patients' && <PatientRegistry searchQuery={searchQuery} />}
              {activeTab === 'admin' && <AdminPanel />}
              {activeTab === 'clinical-ai' && <div className="h-[calc(100vh-180px)]"><VoiceChatAgent /></div>}
              
              {activeTab === 'analytics' && (
                <div className="h-[60vh] flex flex-col items-center justify-center text-slate-500">
                  <p className="text-lg font-bold">Health Metrics & Analytics</p>
                  <p className="text-xs uppercase tracking-widest mt-2 opacity-50">Real-time Data Visualization Module</p>
                </div>
              )}
            </>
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
