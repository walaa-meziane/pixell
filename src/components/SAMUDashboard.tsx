import React, { useState } from 'react';
import { Truck, Send, Mic, Activity, User, AlertCircle, CheckCircle2, LogOut, Bot } from 'lucide-react';
import { samuApi } from '../api';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { analyzePatientDossier } from '../services/geminiService';
import LiveMap from './LiveMap';

export default function SAMUDashboard() {
  const { logout } = useAuth();
  const [formData, setFormData] = useState({
    patient_name: '',
    age: '',
    gender: 'M',
    vitals: '',
    symptoms: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState('');

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const startSamuAi = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Browser not supported");

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setAiLoading(true);
      setAiResponse(''); // Clear previous response
    };

    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (!transcript) return;
      
      setAiLoading(false);
      try {
        const response = await analyzePatientDossier(
          { last_name: 'Emergency', first_name: 'Field' }, 
          `SAMU FIELD CONTEXT: The team reports: "${transcript}". Give immediate emergency diagnostic advice.`
        );
        setAiResponse(response);
        speak(response);
      } catch (err: any) {
        setAiResponse(`Error: ${err.message || "Connection to medical network lost."}`);
        speak("Connection to medical network lost.");
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech Recognition Error:", event.error);
      setAiLoading(false);
      if (event.error === 'no-speech') {
        alert("No speech detected. Please try again.");
      } else if (event.error === 'not-allowed') {
        alert("Microphone access denied.");
      }
    };

    recognition.onend = () => {
      setAiLoading(false);
    };

    try {
      recognition.start();
    } catch (err) {
      console.error("Failed to start recognition:", err);
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await samuApi.create(formData);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      setFormData({
        patient_name: '',
        age: '',
        gender: 'M',
        vitals: '',
        symptoms: '',
        notes: ''
      });
    } catch (err) {
      alert('Failed to send data to hospital');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-rose-500 rounded-3xl shadow-xl shadow-rose-500/20 text-white">
            <Truck size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white">SAMU Emergency Unit</h2>
            <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Ambulance Link v1.0</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="p-4 bg-white/5 hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 rounded-2xl border border-white/5 hover:border-rose-500/20 transition-all flex items-center gap-2 font-bold text-xs uppercase tracking-widest"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>

      <AnimatePresence>
        {success && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-4 bg-emerald-500/20 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-400"
          >
            <CheckCircle2 size={24} />
            <span className="font-bold">Patient data transmitted to Emergency Department!</span>
          </motion.div>
        )}
      </AnimatePresence>

      <LiveMap title="My Dispatch Location" />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="liquid-glass p-8 rounded-[40px] border border-white/10 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black text-slate-500 tracking-widest ml-1">Patient Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  required
                  placeholder="Full Name"
                  className="w-full bg-slate-900/50 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-rose-500/50"
                  value={formData.patient_name}
                  onChange={(e) => setFormData({...formData, patient_name: e.target.value})}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black text-slate-500 tracking-widest ml-1">Age</label>
                <input 
                  type="number"
                  placeholder="Age"
                  className="w-full bg-slate-900/50 border border-white/5 rounded-2xl py-4 px-4 text-white focus:outline-none focus:border-rose-500/50"
                  value={formData.age}
                  onChange={(e) => setFormData({...formData, age: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black text-slate-500 tracking-widest ml-1">Gender</label>
                <select 
                  className="w-full bg-slate-900/50 border border-white/5 rounded-2xl py-4 px-4 text-white focus:outline-none focus:border-rose-500/50"
                  value={formData.gender}
                  onChange={(e) => setFormData({...formData, gender: e.target.value})}
                >
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black text-slate-500 tracking-widest ml-1">Vitals (BP, Pulse, O2%)</label>
            <div className="relative">
              <Activity className="absolute left-4 top-4 text-slate-500" size={18} />
              <textarea 
                placeholder="e.g. 120/80, 75bpm, 98%"
                className="w-full bg-slate-900/50 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-rose-500/50 min-h-[80px]"
                value={formData.vitals}
                onChange={(e) => setFormData({...formData, vitals: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black text-slate-500 tracking-widest ml-1">Symptoms & Symptoms</label>
            <textarea 
              placeholder="Primary symptoms..."
              className="w-full bg-slate-900/50 border border-white/10 rounded-2xl py-4 px-4 text-white focus:outline-none focus:border-rose-500/50 min-h-[80px]"
              value={formData.symptoms}
              onChange={(e) => setFormData({...formData, symptoms: e.target.value})}
            />
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-gradient-to-r from-rose-500 to-red-600 text-white font-black rounded-3xl shadow-xl shadow-rose-500/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 uppercase tracking-widest"
          >
            {loading ? (
              <span className="animate-pulse">Transmitting...</span>
            ) : (
              <>
                <Send size={24} />
                Send to ER Department
              </>
            )}
          </button>
        </div>
      </form>

      {/* AI Assistant for SAMU */}
      <div className="liquid-glass p-6 rounded-[32px] border border-white/5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${aiLoading ? 'bg-rose-500 animate-ping text-white' : 'bg-rose-500/10 text-rose-500'}`}>
              <Mic size={24} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Samu AI</h4>
              <p className="text-[10px] text-slate-500">
                {aiLoading ? "Listening..." : "Voice diagnostic assistant"}
              </p>
            </div>
          </div>
          <button 
            onClick={startSamuAi}
            disabled={aiLoading}
            className="px-6 py-2 bg-rose-500/10 text-rose-500 text-xs font-bold rounded-xl border border-rose-500/20 hover:bg-rose-500 hover:text-white transition-all"
          >
            {aiLoading ? "REC..." : "START"}
          </button>
        </div>
        
        {aiResponse && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-4 bg-white/5 rounded-2xl border border-white/5 text-[11px] text-slate-300 italic leading-relaxed"
          >
            <Bot size={14} className="inline mr-2 text-rose-500" />
            {aiResponse}
          </motion.div>
        )}
      </div>
    </div>
  );
}
