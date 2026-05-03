import React from 'react';
import { Bell, Mic, Settings, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  title: string;
}

export default function Header({ title }: HeaderProps) {
  const { user } = useAuth();
  
  return (
    <header className="fixed top-0 right-0 left-64 h-16 z-40 flex items-center justify-between px-6 bg-slate-950/40 backdrop-blur-md border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
      <div className="flex items-center gap-4">
        <h2 className="text-cyan-400 font-bold text-lg">{title}</h2>
        <span className="h-4 w-[1px] bg-white/10"></span>
        <span className="text-slate-400 text-sm">System Pulse: <span className="text-emerald-400 font-medium">Stable</span></span>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input 
            type="text" 
            placeholder="Search records..." 
            className="bg-white/5 border border-white/10 rounded-full pl-10 pr-4 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500/50 transition-all w-64"
          />
        </div>
        
        <div className="flex items-center gap-4 text-slate-400">
          <button className="hover:bg-white/5 p-2 rounded-full transition-all"><Bell size={20} /></button>
          <button className="hover:bg-white/5 p-2 rounded-full transition-all"><Mic size={20} /></button>
          <button className="hover:bg-white/5 p-2 rounded-full transition-all"><Settings size={20} /></button>
        </div>

        <div className="flex items-center gap-3 pl-4 border-l border-white/10 text-slate-200">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold leading-none">Dr. {user?.last_name || user?.username || 'Medical Staff'}</p>
            <p className="text-[10px] text-cyan-400 uppercase tracking-tighter mt-1">{user?.specialty || user?.role || 'Staff'}</p>
          </div>
          <div className="w-10 h-10 rounded-full border-2 border-cyan-400/30 overflow-hidden bg-cyan-400/10 flex items-center justify-center">
            {user?.profile_image ? (
              <img 
                src={user.profile_image} 
                alt="Profile" 
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-lg font-bold text-cyan-400 uppercase">{user?.username?.[0] || 'D'}</span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
