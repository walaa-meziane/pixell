import React, { useState, useEffect, useRef } from 'react';
import { patientApi, blockchainApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { QRCodeSVG } from 'qrcode.react';
import { motion, AnimatePresence } from 'motion/react';
import { UserPlus, Printer, Search, QrCode, X, CheckCircle2, User, Activity, Bot } from 'lucide-react';
import MedicalAIChatbot from './MedicalAIChatbot';

export default function PatientRegistry({ searchQuery = '' }: { searchQuery?: string }) {
  const { user } = useAuth();
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [activeModalTab, setActiveModalTab] = useState<'overview' | 'clinical'>('overview');
  const [consultationData, setConsultationData] = useState({
    notes: '',
    prescription: '',
    analysis_requests: ''
  });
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
      
      // Also secure on blockchain
      try {
        await blockchainApi.addRecord({
          name: `${formData.first_name} ${formData.last_name}`,
          symptoms: 'New Admission',
          vitals: `Blood: ${formData.blood_type || 'N/A'}`,
          doctor: user?.last_name || 'System'
        });
      } catch (bcErr) {
        console.error('Blockchain sync failed', bcErr);
      }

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
        {patients
          .filter(p => 
            `${p.first_name} ${p.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.qr_id.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .map((patient) => (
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
              className="w-full max-w-lg liquid-glass p-8 rounded-[40px] border border-white/10 relative z-10 max-h-[90vh] flex flex-col"
            >
              <button 
                onClick={() => setSelectedPatient(null)}
                className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-full text-slate-400 z-20"
              >
                <X size={24} />
              </button>

              <div className="flex items-center gap-6 mb-6 border-b border-white/5 pb-2 shrink-0">
                <button 
                  onClick={() => setActiveModalTab('overview')}
                  className={`pb-2 px-1 text-sm font-bold transition-all ${activeModalTab === 'overview' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  Overview
                </button>
                <button 
                  onClick={() => setActiveModalTab('clinical')}
                  className={`pb-2 px-1 text-sm font-bold transition-all ${activeModalTab === 'clinical' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  Clinical Notes
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6">
                {activeModalTab === 'overview' ? (
                  <div className="text-center space-y-4">
                    <div className="inline-block p-4 bg-white rounded-[24px] shadow-2xl shadow-cyan-500/10" ref={printRef}>
                      <QRCodeSVG value={selectedPatient.qr_id} size={150} />
                    </div>
                    
                    <div>
                      <h3 className="text-xl font-bold text-white">{selectedPatient.first_name} {selectedPatient.last_name}</h3>
                      <p className="text-slate-400 text-[10px] font-mono mt-0.5 tracking-tighter">Patient ID: {selectedPatient.qr_id}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-white/5 rounded-2xl text-left border border-white/5">
                        <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Gender</p>
                        <p className="text-white text-sm font-bold">{selectedPatient.gender === 'M' ? 'Male' : 'Female'}</p>
                      </div>
                      <div className="p-3 bg-white/5 rounded-2xl text-left border border-white/5">
                        <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Phone</p>
                        <p className="text-white text-sm font-bold">{selectedPatient.phone || 'N/A'}</p>
                      </div>
                    </div>

                  {/* File Upload Section */}
                  <div className="text-left space-y-4">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <div className="w-1 h-4 bg-cyan-400 rounded-full"></div>
                      Medical Documentation
                    </h4>
                    
                    <div className="space-y-2 max-h-[150px] overflow-y-auto pr-2 custom-scrollbar">
                      {selectedPatient.files?.map((file: any) => (
                        <div key={file.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div className="p-2 bg-cyan-400/10 rounded-lg text-cyan-400">
                               <Activity size={14} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-white truncate">{file.file_name}</p>
                              <p className="text-[9px] text-slate-500 uppercase">{new Date(file.uploaded_at).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <a 
                            href={file.file.startsWith('http') ? file.file : `http://localhost:8080${file.file}`} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-xs font-bold text-cyan-400 hover:underline shrink-0"
                          >
                            View
                          </a>
                        </div>
                      ))}
                      {(!selectedPatient.files || selectedPatient.files.length === 0) && (
                        <p className="text-xs text-slate-500 italic text-center py-4">No documents uploaded yet</p>
                      )}
                    </div>

                    <label className="block w-full py-3 border-2 border-dashed border-white/10 rounded-2xl hover:border-cyan-400/30 hover:bg-white/5 transition-all cursor-pointer text-center group">
                      <span className="text-xs font-bold text-slate-500 group-hover:text-cyan-400 flex items-center justify-center gap-2">
                        <Printer size={16} />
                        {loading ? 'Uploading...' : 'Upload Report (PDF/JPG)'}
                      </span>
                      <input 
                        type="file" 
                        className="hidden" 
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file && selectedPatient) {
                            setLoading(true);
                            const formData = new FormData();
                            formData.append('file', file);
                            formData.append('file_name', file.name);
                            try {
                              const res = await patientApi.uploadFile(selectedPatient.id, formData);
                              // Refresh patient data
                              const updatedPatient = await patientApi.get(selectedPatient.id);
                              setSelectedPatient(updatedPatient);
                              loadPatients(); // Refresh list too
                            } catch (err) {
                              alert('Upload failed');
                            } finally {
                              setLoading(false);
                            }
                          }
                        }}
                      />
                    </label>
                  </div>

                  <button 
                    onClick={handlePrint}
                    className="w-full py-4 bg-white text-slate-950 font-bold rounded-2xl hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
                  >
                    <Printer size={20} />
                    Print ID Card
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                   <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar space-y-4">
                     {selectedPatient.consultations?.map((cons: any) => (
                       <div key={cons.id} className="p-5 bg-white/5 rounded-3xl border border-white/5 space-y-4 group/cons">
                         <div className="flex justify-between items-center border-b border-white/5 pb-3">
                           <div className="flex items-center gap-2">
                             <div className="w-8 h-8 rounded-full bg-cyan-400/10 flex items-center justify-center text-cyan-400">
                               <User size={14} />
                             </div>
                             <div>
                               <span className="text-xs font-bold text-white block">Dr. {cons.doctor_name || 'Staff'}</span>
                               <span className="text-[9px] text-slate-500 uppercase tracking-tighter">{new Date(cons.created_at).toLocaleString()}</span>
                             </div>
                           </div>
                           <button 
                             onClick={() => {
                               const printWindow = window.open('', '_blank');
                               if (printWindow) {
                                 printWindow.document.write(`
                                   <html>
                                     <head>
                                       <title>Medical Report - ${selectedPatient.first_name}</title>
                                       <style>
                                         @page { size: A4; margin: 2cm; }
                                         body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; line-height: 1.6; }
                                         .header { border-bottom: 2px solid #0891b2; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
                                         .patient-info { background: #f8fafc; padding: 20px; border-radius: 10px; margin-bottom: 30px; display: grid; grid-template-cols: 1fr 1fr; gap: 10px; }
                                         .section { margin-bottom: 25px; }
                                         .section-title { font-weight: bold; color: #0891b2; text-transform: uppercase; font-size: 12px; margin-bottom: 10px; border-left: 4px solid #0891b2; padding-left: 10px; }
                                         .content { padding-left: 15px; white-space: pre-wrap; font-size: 14px; }
                                         .footer { margin-top: 50px; border-top: 1px solid #eee; padding-top: 20px; text-align: right; font-size: 12px; }
                                         .stamp { margin-top: 40px; border: 2px solid #ddd; width: 150px; height: 80px; float: right; display: flex; items-center; justify-content: center; color: #ddd; font-weight: bold; border-radius: 5px; }
                                       </style>
                                     </head>
                                     <body>
                                       <div class="header">
                                         <div>
                                           <h1 style="margin:0; color:#0891b2;">MedChain Emergency OS</h1>
                                           <p style="margin:0; font-size:12px; color:#666;">Hospital Digital Record System</p>
                                         </div>
                                         <div style="text-align:right;">
                                           <p style="margin:0; font-weight:bold;">MEDICAL REPORT</p>
                                           <p style="margin:0; font-size:12px;">Ref: ${cons.id}-${selectedPatient.qr_id.substring(0,4)}</p>
                                         </div>
                                       </div>

                                       <div class="patient-info">
                                         <div><strong>Patient:</strong> ${selectedPatient.first_name} ${selectedPatient.last_name}</div>
                                         <div><strong>ID:</strong> ${selectedPatient.qr_id}</div>
                                         <div><strong>DOB:</strong> ${selectedPatient.date_of_birth}</div>
                                         <div><strong>Blood Type:</strong> ${selectedPatient.blood_type || 'N/A'}</div>
                                       </div>

                                       <div class="section">
                                         <div class="section-title">Clinical Findings & Notes</div>
                                         <div class="content">${cons.notes}</div>
                                       </div>

                                       ${cons.prescription ? `
                                       <div class="section">
                                         <div class="section-title">Ordonnance / Prescription</div>
                                         <div class="content" style="background:#f0fdf4; padding:15px; border-radius:8px;">${cons.prescription}</div>
                                       </div>
                                       ` : ''}

                                       ${cons.analysis_requests ? `
                                       <div class="section">
                                         <div class="section-title">Laboratory Analysis Requests</div>
                                         <div class="content" style="background:#fffbeb; padding:15px; border-radius:8px;">${cons.analysis_requests}</div>
                                       </div>
                                       ` : ''}

                                       <div class="footer">
                                         <p>Generated on: ${new Date().toLocaleString()}</p>
                                         <p>By: Dr. ${cons.doctor_name || 'Staff'}</p>
                                         <div class="stamp">DOCTOR STAMP</div>
                                       </div>

                                       <script>window.print(); window.close();</script>
                                     </body>
                                   </html>
                                 `);
                                 printWindow.document.close();
                               }
                             }}
                             className="p-2 bg-white/5 hover:bg-cyan-400 hover:text-slate-950 rounded-xl transition-all opacity-0 group-hover/cons:opacity-100 flex items-center gap-2 text-[10px] font-bold uppercase"
                           >
                             <Printer size={14} />
                             Print Report
                           </button>
                         </div>
                         <div className="space-y-3">
                           <p className="text-xs text-white leading-relaxed"><span className="text-slate-500 font-bold uppercase text-[9px] block mb-1">Diagnosis</span>{cons.notes}</p>
                           <div className="grid grid-cols-2 gap-3">
                             {cons.prescription && (
                               <div className="text-xs text-emerald-400 bg-emerald-400/5 p-3 rounded-2xl border border-emerald-400/10">
                                 <span className="text-emerald-500 font-bold uppercase text-[9px] block mb-1">Ordonnance</span>
                                 {cons.prescription}
                               </div>
                             )}
                             {cons.analysis_requests && (
                               <div className="text-xs text-amber-400 bg-amber-400/5 p-3 rounded-2xl border border-amber-400/10">
                                 <span className="text-amber-500 font-bold uppercase text-[9px] block mb-1">Analyses</span>
                                 {cons.analysis_requests}
                               </div>
                             )}
                           </div>
                           {cons.attachment && (
                             <div className="pt-2">
                               <a 
                                 href={cons.attachment.startsWith('http') ? cons.attachment : `http://localhost:8080${cons.attachment}`}
                                 target="_blank"
                                 rel="noreferrer"
                                 className="flex items-center gap-2 p-2 bg-white/5 rounded-xl border border-white/5 text-[10px] text-cyan-400 font-bold hover:bg-white/10 transition-all w-fit"
                               >
                                 <Printer size={12} />
                                 View Attachment (Radio/Report)
                               </a>
                             </div>
                           )}
                         </div>
                       </div>
                     ))}
                     {(!selectedPatient.consultations || selectedPatient.consultations.length === 0) && (
                       <p className="text-xs text-slate-500 italic text-center py-10">No clinical history found.</p>
                     )}
                   </div>

                   {/* AI Assistant Placeholder */}
                   <div className="p-4 bg-gradient-to-r from-cyan-500/10 to-transparent rounded-2xl border border-cyan-500/20 flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-cyan-400 flex items-center justify-center text-slate-950 shadow-lg shadow-cyan-500/20">
                          <Activity size={20} className="animate-pulse" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">MedChain AI Assistant</p>
                          <p className="text-[10px] text-cyan-400/70">Ready to analyze dossier...</p>
                        </div>
                     </div>
                     <button 
                        onClick={() => setShowChat(true)}
                        className="px-4 py-2 bg-cyan-400/10 text-cyan-400 text-[10px] font-bold rounded-lg border border-cyan-400/20 hover:bg-cyan-400 hover:text-slate-950 transition-all"
                      >
                        OPEN CHAT
                      </button>
                   </div>

                   <div className="pt-4 border-t border-white/5 space-y-4">
                     <h4 className="text-sm font-bold text-white">Add New Clinical Note</h4>
                     <textarea 
                        className="w-full bg-slate-900/50 border border-white/5 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-cyan-400/50 min-h-[80px]"
                        placeholder="Diagnosis & Clinical Notes..."
                        value={consultationData.notes}
                        onChange={(e) => setConsultationData({...consultationData, notes: e.target.value})}
                     />
                     <div className="grid grid-cols-2 gap-4">
                        <textarea 
                          className="w-full bg-slate-900/50 border border-white/5 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-400/50"
                          placeholder="Prescription (Ordonnance)..."
                          value={consultationData.prescription}
                          onChange={(e) => setConsultationData({...consultationData, prescription: e.target.value})}
                        />
                        <textarea 
                          className="w-full bg-slate-900/50 border border-white/5 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400/50"
                          placeholder="Analyses / Tests..."
                          value={consultationData.analysis_requests}
                          onChange={(e) => setConsultationData({...consultationData, analysis_requests: e.target.value})}
                        />
                     </div>
                     
                     {/* New Attachment Input for Consultation */}
                     <div className="flex items-center gap-4">
                        <label className="flex-1 p-3 border border-dashed border-white/10 rounded-xl hover:border-cyan-400/30 cursor-pointer transition-all">
                          <span className="text-[10px] font-bold text-slate-500 flex items-center justify-center gap-2">
                            <Activity size={14} />
                            Attach Radio / Lab Results
                          </span>
                          <input 
                            type="file" 
                            className="hidden" 
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                // @ts-ignore
                                setConsultationData({...consultationData, attachment: file});
                              }
                            }}
                          />
                        </label>
                        {/* @ts-ignore */}
                        {consultationData.attachment && (
                          <div className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                            <CheckCircle2 size={14} /> File Ready
                          </div>
                        )}
                     </div>

                     <button 
                        onClick={async () => {
                          if (!consultationData.notes) return alert('Please enter clinical notes');
                          setLoading(true);
                          
                          const formData = new FormData();
                          formData.append('notes', consultationData.notes);
                          formData.append('prescription', consultationData.prescription);
                          formData.append('analysis_requests', consultationData.analysis_requests);
                          // @ts-ignore
                          if (consultationData.attachment) {
                            // @ts-ignore
                            formData.append('attachment', consultationData.attachment);
                          }

                          try {
                            await patientApi.addConsultation(selectedPatient.id, formData);
                            
                            // Also secure on blockchain
                            try {
                              await blockchainApi.addRecord({
                                name: `${selectedPatient.first_name} ${selectedPatient.last_name}`,
                                symptoms: consultationData.notes,
                                vitals: consultationData.prescription || 'Regular Consultation',
                                doctor: user?.last_name || 'Staff'
                              });
                            } catch (bcErr) {
                              console.error('Blockchain sync failed', bcErr);
                            }

                            const updatedPatient = await patientApi.get(selectedPatient.id);
                            setSelectedPatient(updatedPatient);
                            // @ts-ignore
                            setConsultationData({ notes: '', prescription: '', analysis_requests: '', attachment: null });
                          } catch (err) {
                            alert('Failed to add note');
                          } finally {
                            setLoading(false);
                          }
                        }}
                        className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl transition-all"
                      >
                        {loading ? 'Saving...' : 'Update Patient Profile'}
                     </button>
                   </div>
                </div>
              )}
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

      <AnimatePresence>
        {showChat && selectedPatient && (
          <MedicalAIChatbot 
            patient={selectedPatient} 
            onClose={() => setShowChat(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
