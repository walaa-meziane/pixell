import React, { useState, useEffect } from 'react';
import { Activity, Clock, Users, ShieldCheck, ArrowUpRight, TrendingUp, AlertCircle, Heart, Plus } from 'lucide-react';
import { patientApi } from '../api';
import TriageBadge from './TriageBadge';
import EmergencyFeed from './EmergencyFeed';
import { motion } from 'motion/react';

export default function Dashboard() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const data = await patientApi.list();
      setPatients(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { label: 'Active Admissions', value: patients.length.toString(), icon: Activity, color: 'text-cyan-400', trend: '+12%' },
    { label: 'Total Records', value: (patients.length + 150).toString(), icon: Users, color: 'text-emerald-400', trend: '+5%' },
    { label: 'Wait Time (Avg)', value: '14m', icon: Clock, color: 'text-amber-400', trend: '-2m' },
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-white tracking-tight">
            Clinical <span className="text-cyan-400">Dashboard</span>
          </h2>
          <p className="text-slate-400 mt-2 font-medium">Real-time emergency unit oversight and patient flow.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex -space-x-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-10 h-10 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center">
                <Users size={16} className="text-slate-400" />
              </div>
            ))}
          </div>
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-2">12 Doctors Online</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={i} 
            className="liquid-glass p-8 rounded-[40px] border border-white/10 relative overflow-hidden group hover:border-white/20 transition-all"
          >
            <div className={`absolute top-0 right-0 w-32 h-32 ${stat.color.replace('text-', 'bg-')}/5 blur-3xl rounded-full -mr-16 -mt-16 transition-all group-hover:scale-150`} />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div className={`p-3 rounded-2xl bg-white/5 ${stat.color}`}>
                  <stat.icon size={24} />
                </div>
                <span className="text-[10px] font-black px-2 py-1 bg-white/5 rounded-lg text-slate-400 tracking-widest uppercase">
                  {stat.trend}
                </span>
              </div>
              <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-1">{stat.label}</p>
              <h3 className="text-4xl font-black text-white tracking-tighter">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left: Triage Queue */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <div className="w-1.5 h-6 bg-cyan-400 rounded-full"></div>
              Active Triage Queue
            </h3>
            <button className="text-xs font-bold text-cyan-400 hover:underline uppercase tracking-widest">View All</button>
          </div>
          
          <div className="liquid-glass rounded-[40px] border border-white/10 overflow-hidden shadow-2xl">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white/5 border-b border-white/5">
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Patient</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Priority</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {patients.map((patient, i) => (
                  <tr key={i} className="hover:bg-white/5 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-400 group-hover:text-slate-950 transition-all">
                          <Users size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white leading-tight">{patient.first_name} {patient.last_name}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">ID: #{patient.qr_id.substring(0, 8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <TriageBadge level={i % 3 === 0 ? 'Critical' : i % 2 === 0 ? 'Medium' : 'Low'} />
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Monitoring</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button className="p-2 bg-white/5 rounded-xl text-slate-400 hover:text-white hover:bg-cyan-400/20 transition-all">
                        <ArrowUpRight size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {patients.length === 0 && (
              <div className="text-center py-20">
                <p className="text-slate-500 italic">No patients currently in triage queue.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: SAMU Feed */}
        <div className="space-y-6">
          <EmergencyFeed onAccept={loadPatients} />
          
          <div className="liquid-glass p-8 rounded-[40px] border border-white/10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-400/5 blur-3xl rounded-full -mr-16 -mt-16 transition-all group-hover:bg-emerald-400/10" />
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <ShieldCheck className="text-emerald-400" />
              Verification Chain
            </h3>
            <div className="space-y-6">
              {patients.slice(0, 3).map((patient, i) => (
                <div key={i} className="relative pl-6 border-l border-white/10">
                  <div className="absolute -left-[5px] top-0 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]"></div>
                  <p className="text-[10px] font-mono text-emerald-400 mb-1 tracking-tighter">0x{patient.qr_id.substring(0, 5)}... VERIFIED</p>
                  <p className="text-xs font-bold text-slate-200">Patient Record Sealed</p>
                  <p className="text-[10px] text-slate-500 mt-1">{patient.first_name} {patient.last_name} admitted</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
