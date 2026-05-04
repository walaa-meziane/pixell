import React from 'react';
import { 
  BarChart3, 
  Users, 
  Mic, 
  RefreshCcw, 
  LayoutDashboard, 
  FileText, 
  Settings, 
  HelpCircle,
  Archive,
  AlertTriangle,
  LogOut,
  ShieldAlert,
  Bot
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const { logout, user } = useAuth();
  const { t } = useTranslation();
  
  const menuItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'patients', label: t('patients'), icon: Users },
    { id: 'intake', label: t('intake'), icon: Mic },
    { id: 'clinical-ai', label: 'Clinical AI', icon: Bot },
    { id: 'analytics', label: t('analytics'), icon: BarChart3 },
    ...(user?.role === 'superadmin' ? [{ id: 'admin', label: 'Admin', icon: ShieldAlert }] : []),
    { id: 'settings', label: t('settings'), icon: Settings },
  ];

  return (
    <aside 
      className="fixed left-0 top-0 h-full w-64 z-50 flex flex-col py-6 bg-slate-950/60 backdrop-blur-xl border-r border-white/10 shadow-2xl transition-all duration-500"
    >
      <div className="px-6 mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl overflow-hidden bg-white shadow-lg shadow-cyan-500/20">
            <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-2xl font-black text-cyan-400 drop-shadow-[0_0_8px_rgba(0,240,255,0.5)]">MedChain</h1>
        </div>
        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Emergency System v1.0</p>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
              activeTab === item.id 
                ? 'bg-cyan-400/10 text-cyan-400 border-r-2 border-cyan-400' 
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
            }`}
          >
            <item.icon size={20} />
            <span className="font-semibold">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="px-4 mt-auto pt-6 border-t border-white/10 space-y-2">
        <div className="px-4 py-3 mb-2 rounded-xl bg-white/5 flex items-center gap-3 overflow-hidden">
          <div className="w-8 h-8 rounded-full bg-cyan-400/20 flex items-center justify-center shrink-0">
             {user?.profile_image ? (
               <img 
                 src={user.profile_image.startsWith('http') ? user.profile_image : `http://localhost:8080${user.profile_image}`} 
                 className="w-full h-full object-cover rounded-full" 
               />
             ) : (
               <span className="text-xs font-bold text-cyan-400 uppercase">{user?.username?.[0] || 'D'}</span>
             )}
          </div>
          <div className="min-w-0">
             <p className="text-xs font-bold text-white truncate">Dr. {user?.last_name || user?.username}</p>
             <p className="text-[10px] text-slate-500 uppercase tracking-tighter truncate">{user?.specialty || 'Medical Staff'}</p>
          </div>
        </div>

        <button className="w-full mb-4 py-3 bg-gradient-to-r from-red-500 to-rose-700 text-white rounded-xl font-bold shadow-lg shadow-red-500/20 active:scale-95 transition-all flex items-center justify-center gap-2">
          <AlertTriangle size={18} />
          {t('emergency_alert')}
        </button>
        
        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-2 text-slate-400 hover:text-red-400 transition-colors group"
        >
          <LogOut size={18} className="group-hover:translate-x-1 transition-transform" />
          <span className="text-sm font-semibold">{t('sign_out')}</span>
        </button>
      </div>
    </aside>
  );
}
