import React, { useEffect, useState } from 'react';
import { authApi } from '../api';
import { CheckCircle, Clock, ShieldAlert, UserCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function AdminPanel() {
  const { t } = useTranslation();
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDoctors = async () => {
    try {
      const data = await authApi.getDoctors();
      setDoctors(data);
    } catch (error) {
      console.error('Failed to fetch doctors', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleApprove = async (id: number) => {
    try {
      await authApi.approveDoctor(id);
      fetchDoctors();
    } catch (error) {
      console.error('Failed to approve doctor', error);
      alert('Error approving doctor');
    }
  };

  const pendingDoctors = doctors.filter(d => !d.is_active);
  const activeDoctors = doctors.filter(d => d.is_active);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <ShieldAlert className="text-cyan-400" size={24} />
          <h2 className="text-xl font-bold text-white">Pending Approvals</h2>
        </div>
        
        {pendingDoctors.length === 0 ? (
          <div className="text-center py-8 text-slate-400 bg-white/5 rounded-xl border border-white/5">
            <CheckCircle className="mx-auto mb-3 text-cyan-400/50" size={32} />
            <p>No pending approvals. All accounts are active.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {pendingDoctors.map(doctor => (
              <div key={doctor.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10 hover:border-cyan-500/30 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-cyan-400/20 flex items-center justify-center">
                    <span className="text-lg font-bold text-cyan-400 uppercase">{doctor.username[0]}</span>
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-lg">{doctor.first_name} {doctor.last_name}</h3>
                    <p className="text-sm text-slate-400">@{doctor.username} • {doctor.email}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs px-2 py-1 bg-white/5 rounded-md text-slate-300 font-medium">Card: {doctor.carte_med_number || 'N/A'}</span>
                      <span className="text-xs px-2 py-1 bg-white/5 rounded-md text-slate-300 font-medium">{doctor.specialty || 'General'}</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleApprove(doctor.id)}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-cyan-500/25 active:scale-95 transition-all flex items-center gap-2"
                >
                  <UserCheck size={18} />
                  Approve Account
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <UserCheck className="text-emerald-400" size={24} />
          <h2 className="text-xl font-bold text-white">Active Accounts</h2>
        </div>
        
        <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {activeDoctors.map(doctor => (
            <div key={doctor.id} className="p-4 bg-white/5 rounded-xl border border-white/5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-400/10 flex items-center justify-center">
                <span className="text-sm font-bold text-emerald-400 uppercase">{doctor.username[0]}</span>
              </div>
              <div className="min-w-0">
                <p className="text-white font-semibold truncate">{doctor.first_name} {doctor.last_name}</p>
                <p className="text-xs text-slate-400 truncate">{doctor.role} • {doctor.specialty || 'General'}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
