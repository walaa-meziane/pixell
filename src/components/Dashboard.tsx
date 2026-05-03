import React from 'react';
import { motion } from 'motion/react';
import { Activity, Clock, Users, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { mockPatients } from '../mockData';
import TriageBadge from './TriageBadge';

export default function Dashboard() {
  const stats = [
    { label: 'Active Admissions', value: '12', icon: Users, color: 'text-cyan-400' },
    { label: 'Critically Urgent', value: '03', icon: Activity, color: 'text-rose-500' },
    { label: 'Avg Triage Time', value: '4m', icon: Clock, color: 'text-amber-400' },
    { label: 'Verified Blocks', value: '1.2k', icon: ShieldCheck, color: 'text-emerald-400' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="liquid-glass p-5 rounded-2xl relative overflow-hidden group hover:scale-[1.02] transition-transform"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">{stat.label}</p>
                <h3 className="text-3xl font-black text-white">{stat.value}</h3>
              </div>
              <div className={`p-2 rounded-xl bg-white/5 ${stat.color}`}>
                <stat.icon size={24} />
              </div>
            </div>
            <div className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent w-full opacity-0 group-hover:opacity-100 transition-opacity`}></div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Queue */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <div className="w-1.5 h-6 bg-cyan-400 rounded-full"></div>
              Live Triage Queue
            </h3>
            <button className="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-bold">
              VIEW FULL QUEUE <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="liquid-glass rounded-3xl overflow-hidden border border-white/5 shadow-2xl">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white/5 text-[10px] uppercase font-black tracking-widest text-slate-500 border-b border-white/5">
                  <th className="px-6 py-4">Patient</th>
                  <th className="px-6 py-4">Symptoms</th>
                  <th className="px-6 py-4">Triage</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-2 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {mockPatients.map((patient, i) => (
                  <motion.tr 
                    key={patient.name}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 + i * 0.05 }}
                    className="group hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-slate-100 group-hover:text-cyan-400 transition-colors">{patient.name}</p>
                        <p className="text-[10px] text-slate-500">{patient.age}Y • {patient.gender}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs text-slate-400 line-clamp-1 max-w-[200px] italic">"{patient.symptoms}"</p>
                    </td>
                    <td className="px-6 py-4">
                      <TriageBadge level={patient.triagePriority} />
                    </td>
                    <td className="px-6 py-4">
                       <span className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase">
                          <span className={`w-1.5 h-1.5 rounded-full ${patient.status === 'Treating' ? 'bg-cyan-400 animate-pulse' : 'bg-slate-500'}`}></span>
                          {patient.status}
                       </span>
                    </td>
                    <td className="px-2 py-4">
                      <button className="p-2 opacity-0 group-hover:opacity-100 transition-opacity text-cyan-400">
                        <ArrowUpRight size={18} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* System Activity */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold flex items-center gap-2 px-2">
            <div className="w-1.5 h-6 bg-emerald-400 rounded-full"></div>
            Verification Chain
          </h3>
          <div className="liquid-glass rounded-3xl p-6 border border-white/5 bg-gradient-to-br from-white/5 to-transparent">
            <div className="space-y-6">
              {[1, 2, 3].map((_, i) => (
                <div key={i} className="relative pl-6 border-l border-white/10">
                  <div className="absolute -left-[5px] top-0 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]"></div>
                  <p className="text-[10px] font-mono text-emerald-400 mb-1 tracking-tighter">0x76a...9b42 VERIFIED</p>
                  <p className="text-xs font-bold text-slate-200">Patient Record Sealed</p>
                  <p className="text-[10px] text-slate-500 mt-1">Diagnosis finalized by Dr. Chen</p>
                  <p className="text-[9px] text-slate-600 font-mono mt-2 uppercase">Hash Consistency: 100%</p>
                </div>
              ))}
              <div className="pt-4 border-t border-white/5">
                <button className="w-full py-2 rounded-xl text-[11px] font-bold text-cyan-400 border border-cyan-400/30 hover:bg-cyan-400/10 transition-all uppercase tracking-widest">
                  View Full Chain Audit
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
