import React, { useState } from 'react';
import { Bell, Mic, Settings, Search, X, AlertCircle, CheckCircle2, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';

interface HeaderProps {
  title: string;
  setActiveTab?: (tab: string) => void;
  setSearchQuery?: (query: string) => void;
}

export default function Header({ title, setActiveTab, setSearchQuery }: HeaderProps) {
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  
  const notifications = [
    {
      id: '1',
      type: 'critical',
      title: 'CRITICAL TRIAGE',
      message: 'Unidentified patient in Room 4 showing signs of acute respiratory distress.',
      time: '2m ago'
    },
    {
      id: '2',
      type: 'success',
      title: 'BLOCKCHAIN SYNC',
      message: 'Clinical records for Patient #8842 have been securely committed.',
      time: '15m ago'
    },
    {
      id: '3',
      type: 'info',
      title: 'AI AGENT READY',
      message: 'Gemini 3 model has been successfully initialized.',
      time: '1h ago'
    }
  ];
  
  const [isListening, setIsListening] = useState(false);

  const startVoiceCommand = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Voice commands not supported in this browser.");

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const command = event.results[0][0].transcript.toLowerCase();
      console.log("Voice Command:", command);
      
      // Navigation Commands
      if (command.includes("dashboard") || command.includes("overview")) setActiveTab?.('dashboard');
      if (command.includes("patient") || command.includes("record")) setActiveTab?.('patients');
      if (command.includes("intake") || command.includes("admission")) setActiveTab?.('intake');
      if (command.includes("setting")) setActiveTab?.('settings');
      
      // Search Command (e.g., "Search for Ahmed")
      if (command.includes("search for")) {
        const query = command.split("search for")[1].trim();
        setSearchQuery?.(query);
        setActiveTab?.('patients');
      }
    };
    
    recognition.start();
  };

  return (
    <header className="fixed top-0 right-0 left-64 h-16 z-[200] flex items-center justify-between px-6 bg-slate-950/40 backdrop-blur-md border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
      <div className="flex items-center gap-4">
        <h2 className="text-cyan-400 font-bold text-lg">{title}</h2>
        <span className="h-4 w-[1px] bg-white/10"></span>
        <span className="text-slate-400 text-sm">System Pulse: <span className="text-emerald-400 font-medium">Stable</span></span>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex relative">
          <button 
            onClick={() => setActiveTab?.('patients')}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-cyan-400 transition-colors"
          >
            <Search size={16} />
          </button>
          <input 
            type="text" 
            placeholder="Search records..." 
            onChange={(e) => setSearchQuery?.(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setActiveTab?.('patients');
            }}
            className="bg-white/5 border border-white/10 rounded-full pl-10 pr-4 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500/50 transition-all w-64 text-white"
          />
        </div>
        
        <div className="flex items-center gap-4 text-slate-400 relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={`hover:bg-white/5 p-2 rounded-full transition-all relative ${showNotifications ? 'bg-white/10 text-cyan-400' : ''}`}
          >
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-slate-950"></span>
          </button>
          
          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute top-full right-0 mt-3 w-80 liquid-glass rounded-3xl border border-white/10 shadow-2xl overflow-hidden z-[300]"
              >
                <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/5">
                   <h4 className="text-xs font-black uppercase tracking-widest text-white">Notifications</h4>
                   <button onClick={() => setShowNotifications(false)} className="hover:text-white"><X size={14} /></button>
                </div>
                <div className="max-h-96 overflow-y-auto custom-scrollbar">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-4 border-b border-white/5 hover:bg-white/5 transition-all cursor-pointer group">
                      <div className="flex gap-3">
                         <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
                           n.type === 'critical' ? 'bg-red-500/20 text-red-400' :
                           n.type === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-cyan-400/20 text-cyan-400'
                         }`}>
                           {n.type === 'critical' ? <AlertCircle size={16} /> :
                            n.type === 'success' ? <CheckCircle2 size={16} /> : <Zap size={16} />}
                         </div>
                         <div className="flex-1 min-w-0">
                           <div className="flex justify-between items-start">
                              <p className={`text-[9px] font-black uppercase mb-1 ${
                                n.type === 'critical' ? 'text-red-400' :
                                n.type === 'success' ? 'text-emerald-400' : 'text-cyan-400'
                              }`}>{n.title}</p>
                              <span className="text-[8px] text-slate-500 font-bold">{n.time}</span>
                           </div>
                           <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">{n.message}</p>
                         </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3 bg-white/5 text-center">
                   <button className="text-[10px] font-black uppercase tracking-widest text-cyan-400 hover:text-cyan-300">View All Records</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button 
            onClick={startVoiceCommand}
            className={`p-2 rounded-full transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'hover:bg-white/5'}`}
          >
            <Mic size={20} />
          </button>
          <button 
            onClick={() => setActiveTab?.('settings')}
            className="hover:bg-white/5 p-2 rounded-full transition-all"
          >
            <Settings size={20} />
          </button>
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
