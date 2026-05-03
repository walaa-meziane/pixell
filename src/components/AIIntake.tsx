import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Send, Loader2, Stethoscope, AlertCircle, CheckCircle2, QrCode } from 'lucide-react';
import { motion } from 'motion/react';
import { ruleInformationTriage } from '../lib/triage';
import { DiagnosisSuggestion } from '../types';
import { getDiagnosisSuggestions } from '../services/geminiService';

export default function AIIntake() {
  const [isRecording, setIsRecording] = useState(false);
  const [symptoms, setSymptoms] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [suggestions, setSuggestions] = useState<DiagnosisSuggestion[]>([]);
  const [triage, setTriage] = useState<any>(null);

  // Speech Recognition Setup
  const handleStartRecording = () => {
    setIsRecording(true);
    // In a real app, uses Web Speech API
    setTimeout(() => {
       setIsRecording(false);
       setSymptoms("42 year old male patient presenting with severe chest pressure radiating to left arm since 20 minutes ago. Patient is diaphoretic and reporting nausea.");
    }, 3000);
  };

  const processSymptoms = async () => {
    if (!symptoms) return;
    setIsProcessing(true);
    
    // Local Triage Logic
    const localTriage = ruleInformationTriage(symptoms);
    setTriage(localTriage);

    try {
      const results = await getDiagnosisSuggestions(symptoms, 42, 'Male');
      setSuggestions(results);
    } catch (err) {
      console.error(err);
      // Fallback suggestions
      setSuggestions([
        { condition: "Acute Myocardial Infarction", probability: 0.85, explanation: "Classic presentation of pressure with radiation.", priority: "Critical" },
        { condition: "Angina Pectoris", probability: 0.60, explanation: "Ischemic heart disease symptoms.", priority: "Urgent" }
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
      <div className="space-y-6">
        <h3 className="text-xl font-bold flex items-center gap-2 px-2">
          <div className="w-1.5 h-6 bg-cyan-400 rounded-full"></div>
          Emergency Intake
        </h3>

        <div className="liquid-glass rounded-3xl p-8 border border-white/5 space-y-6">
          <div className="relative group">
            <textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              className="w-full bg-slate-900/50 border border-white/10 rounded-2xl p-6 min-h-[200px] text-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/30 transition-all resize-none"
              placeholder="Describe symptoms or use voice intake..."
            />
            <div className="absolute top-4 right-4 flex gap-2">
              <button 
                onClick={handleStartRecording}
                className={`p-4 rounded-full transition-all shadow-xl ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-cyan-500 hover:bg-cyan-400'}`}
              >
                {isRecording ? <MicOff size={24} className="text-white" /> : <Mic size={24} className="text-white" />}
              </button>
            </div>
            {isRecording && (
              <div className="absolute bottom-6 left-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                <span className="text-xs font-bold text-red-400 uppercase tracking-widest">Listening...</span>
              </div>
            )}
          </div>

          <button 
            onClick={processSymptoms}
            disabled={isProcessing || !symptoms}
            className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-600 rounded-2xl text-slate-950 font-black text-lg transition-all flex items-center justify-center gap-3 shadow-lg shadow-cyan-500/20 active:scale-95"
          >
            {isProcessing ? <Loader2 className="animate-spin" /> : <Stethoscope />}
            EXECUTE SMART TRIAGE
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-xl font-bold flex items-center gap-2 px-2">
          <div className="w-1.5 h-6 bg-emerald-400 rounded-full"></div>
          Triage Insight
        </h3>

        {triage ? (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Triage Banner */}
            <div className={`p-6 rounded-3xl border ${triage.level === 'Critical' ? 'bg-red-500/20 border-red-500/30' : 'bg-emerald-500/20 border-emerald-500/30'}`}>
              <div className="flex items-center justify-between mb-4">
                <span className={`px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest ${triage.level === 'Critical' ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'}`}>
                  {triage.level} PRIORITY
                </span>
                <span className="text-[10px] font-mono text-slate-400">ID: #SYS-ALGO-402</span>
              </div>
              <h4 className="text-2xl font-black mb-2">{triage.reason}</h4>
              <p className="text-slate-300 text-sm italic">Suggested Action: {triage.suggestedAction}</p>
            </div>

            {/* AI Diagnosis List */}
            <div className="liquid-glass rounded-3xl p-6 border border-white/5 space-y-4">
              <h5 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <AlertCircle size={14} /> AI Differential Diagnoses
              </h5>
              <div className="space-y-3">
                {suggestions.map((diag, i) => (
                  <div key={i} className="bg-white/5 border border-white/5 p-4 rounded-2xl flex items-center justify-between group hover:bg-white/10 transition-all">
                    <div>
                      <p className="font-bold text-slate-100">{diag.condition}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{diag.explanation}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-cyan-400">{Math.round(diag.probability * 100)}%</p>
                      <p className="text-[9px] text-slate-500 uppercase">Match</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Blockchain Mock Seal */}
            <div className="flex gap-4">
               <button className="flex-1 py-4 bg-white/5 border border-white/10 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-all text-sm">
                  <QrCode size={20} /> Generate Patient ID
               </button>
               <button className="flex-1 py-4 bg-emerald-500 rounded-2xl font-black text-slate-950 flex items-center justify-center gap-2 hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 text-sm">
                  <CheckCircle2 size={20} /> COMMMIT TO CHAIN
               </button>
            </div>
          </motion.div>
        ) : (
          <div className="h-[400px] liquid-glass flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 text-slate-500">
            <AlertCircle size={48} className="mb-4 opacity-20" />
            <p className="font-bold uppercase tracking-widest text-xs">Waiting for Input Analysis</p>
          </div>
        )}
      </div>
    </div>
  );
}
