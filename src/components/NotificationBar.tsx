import React, { useState, useEffect } from 'react';
import { Bell, AlertCircle, CheckCircle2, Info, X, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'critical';
  title: string;
  message: string;
  timestamp: Date;
}

export default function NotificationBar() {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'critical',
      title: 'CRITICAL TRIAGE',
      message: 'Unidentified patient in Room 4 showing signs of acute respiratory distress.',
      timestamp: new Date()
    },
    {
      id: '2',
      type: 'success',
      title: 'BLOCKCHAIN SYNC',
      message: 'Clinical records for Patient #8842 have been securely committed.',
      timestamp: new Date()
    }
  ]);

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="fixed top-24 right-6 z-[300] w-full max-w-sm space-y-4 pointer-events-none">
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            className="pointer-events-auto"
          >
            <div className={`relative overflow-hidden liquid-glass border border-white/5 rounded-2xl shadow-2xl p-4 flex gap-4 ${
              n.type === 'critical' ? 'border-l-4 border-l-red-500 bg-red-500/5' :
              n.type === 'success' ? 'border-l-4 border-l-emerald-500 bg-emerald-500/5' :
              'border-l-4 border-l-cyan-400 bg-cyan-400/5'
            }`}>
              {/* Animated Glow Background */}
              <div className={`absolute -right-4 -top-4 w-24 h-24 blur-3xl opacity-20 rounded-full ${
                n.type === 'critical' ? 'bg-red-500' :
                n.type === 'success' ? 'bg-emerald-500' : 'bg-cyan-400'
              }`}></div>

              <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
                n.type === 'critical' ? 'bg-red-500/20 text-red-400' :
                n.type === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-cyan-400/20 text-cyan-400'
              }`}>
                {n.type === 'critical' ? <AlertCircle size={20} /> :
                 n.type === 'success' ? <CheckCircle2 size={20} /> : <Zap size={20} />}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h5 className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 ${
                    n.type === 'critical' ? 'text-red-400' :
                    n.type === 'success' ? 'text-emerald-400' : 'text-cyan-400'
                  }`}>
                    {n.title}
                  </h5>
                  <button 
                    onClick={() => removeNotification(n.id)}
                    className="text-slate-500 hover:text-white transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
                <p className="text-xs text-slate-200 font-medium leading-relaxed truncate-2-lines">
                  {n.message}
                </p>
                <span className="text-[9px] text-slate-500 font-bold mt-2 block uppercase">
                  {n.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Clinical Sync Active
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
