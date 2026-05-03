import React, { useState, useEffect, useRef } from 'react';
import { patientApi } from '../api';
import { QRCodeSVG } from 'qrcode.react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Printer, Search, QrCode, X, CheckCircle2, User } from 'lucide-react';

export default function PatientRegistry() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    gender: 'M',
    phone: '',
    blood_type: ''
  });

  const printRef = useRef<HTMLDivElement>(null);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newPatient = await patientApi.create(formData);
      setPatients([newPatient, ...patients]);
      setShowForm(false);
      setSelectedPatient(newPatient);
      setFormData({
        first_name: '',
        last_name: '',
        date_of_birth: '',
        gender: 'M',
        phone: '',
        blood_type: ''
      });
    } catch (err) {
      alert('Failed to register patient');
    }
  };

  const handlePrint = () => {
    const printContent = printRef.current;
    const windowUrl = 'about:blank';
    const uniqueName = new Date().getTime();
    const windowName = 'Print' + uniqueName;
    const printWindow = window.open(windowUrl, windowName, 'left=50000,top=50000,width=0,height=0');

    if (printWindow && printContent) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Patient ID Card</title>
            <style>
              body { font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; }
              .card { border: 2px solid #333; padding: 40px; border-radius: 20px; text-align: center; width: 300px; }
              .qr-container { margin: 20px 0; }
              h2 { margin: 10px 0; color: #0891b2; }
              p { margin: 5px 0; color: #666; }
            </style>
          </head>
          <body>
            <div class="card">
              <img src="/logo.png" style="width: 50px; margin-bottom: 10px;" />
              <h2>MedChain OS</h2>
              <div class="qr-container">
                ${printContent.innerHTML}
              </div>
              <h3>${selectedPatient.first_name} ${selectedPatient.last_name}</h3>
              <p>ID: ${selectedPatient.qr_id.substring(0, 8)}</p>
              <p>DOB: ${selectedPatient.date_of_birth}</p>
            </div>
            <script>
              setTimeout(() => {
                window.print();
                window.close();
              }, 500);
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom duration-500">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <div className="w-1.5 h-6 bg-cyan-400 rounded-full"></div>
          Patient Records
        </h3>
        <button 
          onClick={() => setShowForm(true)}
          className="bg-cyan-500 text-slate-950 px-6 py-2 rounded-xl font-bold hover:bg-cyan-400 transition-all shadow-lg shadow-cyan-500/20 flex items-center gap-2"
        >
          <UserPlus size={18} />
          New Admission
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {patients.map((patient) => (
          <div 
            key={patient.id} 
            className="liquid-glass p-6 rounded-3xl border border-white/5 hover:border-cyan-400/30 transition-all group cursor-pointer"
            onClick={() => setSelectedPatient(patient)}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-cyan-400 group-hover:bg-cyan-400 group-hover:text-slate-950 transition-all">
                <User size={24} />
              </div>
              <div className="p-2 bg-white/5 rounded-lg">
                <QrCode size={20} className="text-slate-500" />
              </div>
            </div>
            
            <h4 className="font-bold text-lg text-white">{patient.first_name} {patient.last_name}</h4>
            <p className="text-xs text-slate-400 font-mono mb-4">#{patient.qr_id.substring(0, 8)}</p>
            
            <div className="grid grid-cols-2 gap-4 text-[10px] uppercase font-black text-slate-500 tracking-widest">
              <div>
                <p>DOB</p>
                <p className="text-white mt-1 text-xs">{patient.date_of_birth}</p>
              </div>
              <div>
                <p>Blood</p>
                <p className="text-cyan-400 mt-1 text-xs">{patient.blood_type || 'N/A'}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal for Patient Details & QR */}
      <AnimatePresence>
        {selectedPatient && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPatient(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-lg liquid-glass p-8 rounded-[40px] border border-white/10 relative z-10"
            >
              <button 
                onClick={() => setSelectedPatient(null)}
                className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-full text-slate-400"
              >
                <X size={24} />
              </button>

              <div className="text-center space-y-6">
                <div className="inline-block p-6 bg-white rounded-[32px] shadow-2xl shadow-cyan-500/10" ref={printRef}>
                  <QRCodeSVG value={selectedPatient.qr_id} size={200} />
                </div>
                
                <div>
                  <h3 className="text-2xl font-bold text-white">{selectedPatient.first_name} {selectedPatient.last_name}</h3>
                  <p className="text-slate-400 text-sm font-mono mt-1">Patient ID: {selectedPatient.qr_id}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-2xl text-left">
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Gender</p>
                    <p className="text-white font-bold">{selectedPatient.gender === 'M' ? 'Male' : 'Female'}</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl text-left">
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Phone</p>
                    <p className="text-white font-bold">{selectedPatient.phone || 'N/A'}</p>
                  </div>
                </div>

                <button 
                  onClick={handlePrint}
                  className="w-full py-4 bg-white text-slate-950 font-bold rounded-2xl hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
                >
                  <Printer size={20} />
                  Print ID Card
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal for New Admission Form */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="w-full max-w-xl liquid-glass p-8 rounded-[40px] border border-white/10 relative z-10"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-white">New Patient Admission</h3>
                <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white"><X size={24} /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-slate-500 tracking-widest ml-1">First Name</label>
                    <input 
                      required
                      className="w-full bg-slate-900/50 border border-white/5 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-400/50"
                      value={formData.first_name}
                      onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-slate-500 tracking-widest ml-1">Last Name</label>
                    <input 
                      required
                      className="w-full bg-slate-900/50 border border-white/5 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-400/50"
                      value={formData.last_name}
                      onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-slate-500 tracking-widest ml-1">Date of Birth</label>
                    <input 
                      type="date"
                      required
                      className="w-full bg-slate-900/50 border border-white/5 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-400/50"
                      value={formData.date_of_birth}
                      onChange={(e) => setFormData({...formData, date_of_birth: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-slate-500 tracking-widest ml-1">Gender</label>
                    <select 
                      className="w-full bg-slate-900/50 border border-white/5 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-400/50"
                      value={formData.gender}
                      onChange={(e) => setFormData({...formData, gender: e.target.value})}
                    >
                      <option value="M">Male</option>
                      <option value="F">Female</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-slate-500 tracking-widest ml-1">Phone Number</label>
                    <input 
                      className="w-full bg-slate-900/50 border border-white/5 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-400/50"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-slate-500 tracking-widest ml-1">Blood Type</label>
                    <input 
                      className="w-full bg-slate-900/50 border border-white/5 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-400/50"
                      placeholder="e.g. A+"
                      value={formData.blood_type}
                      onChange={(e) => setFormData({...formData, blood_type: e.target.value})}
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-2xl shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-2 mt-4"
                >
                  <CheckCircle2 size={20} />
                  Complete Registration
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
