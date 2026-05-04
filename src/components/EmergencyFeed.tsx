import React, { useState, useEffect } from 'react';
import { Truck, Clock, CheckCircle2, AlertTriangle, ChevronRight, Activity } from 'lucide-react';
import { samuApi } from '../api';
import { motion, AnimatePresence } from 'motion/react';
import LiveMap from './LiveMap';

export default function EmergencyFeed({ onAccept }: { onAccept?: () => void }) {
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPending();
    const interval = setInterval(loadPending, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, []);

  const loadPending = async () => {
    try {
      const data = await samuApi.pending();
      setCases(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id: number) => {
    try {
      await samuApi.accept(id);
      loadPending(); // Refresh local list
      if (onAccept) onAccept(); // Refresh parent dashboard
    } catch (err) {
      alert('Case already accepted by another doctor');
    }
  };

  if (loading && cases.length === 0) return <div className="animate-pulse h-40 bg-white/5 rounded-3xl" />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
          <AlertTriangle size={16} className="text-rose-500" />
          Live SAMU Feed
        </h3>
        {cases.length > 0 && (
          <span className="px-2 py-1 bg-rose-500 text-white text-[10px] font-bold rounded-full animate-pulse">
            {cases.length} INCOMING
          </span>
        )}
      </div>

      <AnimatePresence mode='popLayout'>
        {cases.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-8 text-center bg-white/5 rounded-[32px] border border-dashed border-white/10"
          >
            <Truck size={32} className="mx-auto text-slate-700 mb-2" />
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">No active SAMU arrivals</p>
          </motion.div>
        ) : (
          <div className="grid gap-4">
            {cases.map((caseItem) => (
              <motion.div 
                key={caseItem.id}
                layout
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, x: 50 }}
                className="liquid-glass p-5 rounded-[32px] border border-rose-500/20 shadow-xl shadow-rose-500/5 relative overflow-hidden group"
              >
                {/* Status Bar */}
                <div className="absolute top-0 left-0 w-1.5 h-full bg-rose-500" />
                
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500">
                      <Truck size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-white leading-tight">{caseItem.patient_name}</h4>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">
                        From Team: {caseItem.samu_team_name}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-[10px] text-rose-400 font-black uppercase tracking-widest">
                       <Clock size={10} />
                       {new Date(caseItem.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <p className="text-xs text-white font-bold">{caseItem.age}y / {caseItem.gender}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="p-3 bg-white/5 rounded-2xl">
                    <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mb-1 flex items-center gap-1">
                      <Activity size={10} className="text-rose-500" />
                      Vitals
                    </p>
                    <p className="text-xs text-white font-medium">{caseItem.vitals || 'No data'}</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-2xl">
                    <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mb-1">Symptoms</p>
                    <p className="text-xs text-white font-medium truncate">{caseItem.symptoms || 'No data'}</p>
                  </div>
                </div>

                {/* Tracking Map Integration */}
                <div className="mb-4">
                  <LiveMap height="120px" title={`Tracking Unit ${caseItem.samu_team_name}`} />
                </div>

                <button 
                  onClick={() => handleAccept(caseItem.id)}
                  className="w-full py-3 bg-rose-500 hover:bg-rose-400 text-white font-black rounded-2xl transition-all shadow-lg shadow-rose-500/20 flex items-center justify-center gap-2 group-hover:scale-[1.02]"
                >
                  <CheckCircle2 size={18} />
                  ACCEPT CASE
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
