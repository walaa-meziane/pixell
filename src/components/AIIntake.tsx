import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Loader2, Stethoscope, CheckCircle2, QrCode, Bot, User, Calendar, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getDiagnosisSuggestions } from '../services/geminiService';
import { DiagnosisSuggestion } from '../types';
import { blockchainApi } from '../api';

const PRIORITY_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  Critical: { bg: 'bg-red-500/10 border-red-500/30',    text: 'text-red-400',    dot: 'bg-red-500' },
  Urgent:   { bg: 'bg-amber-500/10 border-amber-500/30', text: 'text-amber-400',  dot: 'bg-amber-500' },
  Stable:   { bg: 'bg-emerald-500/10 border-emerald-500/30', text: 'text-emerald-400', dot: 'bg-emerald-500' },
};

export default function AIIntake() {
  const [symptoms, setSymptoms]     = useState('');
  const [age, setAge]               = useState<number | ''>('');
  const [gender, setGender]         = useState('Male');
  const symptomsRef                 = useRef('');
  const [isRecording, setIsRecording]   = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving]         = useState(false);
  const [savedToChain, setSavedToChain] = useState(false);
  const [suggestions, setSuggestions]   = useState<DiagnosisSuggestion[]>([]);
  const [hasResult, setHasResult]       = useState(false);
  const [error, setError]               = useState<string | null>(null);

  useEffect(() => {
    symptomsRef.current = symptoms;
  }, [symptoms]);

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const handleStartRecording = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SR) return alert('Browser not supported. Use Chrome.');

      const recognition = new SR();
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onstart  = () => { setIsRecording(true); setSymptoms(''); };
      recognition.onresult = (event: any) => {
        let t = '';
        for (let i = event.resultIndex; i < event.results.length; ++i)
          t += event.results[i][0].transcript;
        setSymptoms(t);
      };
      recognition.onerror = () => setIsRecording(false);
      recognition.onend   = () => {
        setIsRecording(false);
        if (symptomsRef.current.trim()) processSymptoms(symptomsRef.current);
      };
      recognition.start();
    } catch (err: any) {
      setIsRecording(false);
      alert(`Microphone Error: ${err.message}`);
    }
  };

  const processSymptoms = async (inputSymptoms?: string) => {
    const finalSymptoms = inputSymptoms || symptoms;
    if (!finalSymptoms.trim()) return;

    setIsProcessing(true);
    setHasResult(false);
    setError(null);
    setSavedToChain(false);

    try {
      const patientAge = typeof age === 'number' ? age : 30;
      const results = await getDiagnosisSuggestions(finalSymptoms, patientAge, gender);
      setSuggestions(results);
      setHasResult(true);
      if (results.length > 0) {
        speak(`Analysis complete. Primary concern: ${results[0].condition} — ${results[0].priority} priority.`);
      }
    } catch (err: any) {
      setError(err.message || 'AI analysis failed. Check your API key.');
    } finally {
      setIsProcessing(false);
    }
  };

  const saveToBlockchain = async () => {
    if (!suggestions.length) return;
    setIsSaving(true);
    try {
      await blockchainApi.addRecord({
        name: `Anonymous Patient, Age: ${age || 'N/A'}`,
        symptoms,
        vitals: suggestions[0]?.priority || 'N/A',
        doctor: 'AI Triage System',
      });
      setSavedToChain(true);
      speak('Patient record secured on blockchain.');
    } catch {
      alert('Blockchain save failed. Make sure the blockchain server is running.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
      {/* ── LEFT: Intake Form ── */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold flex items-center gap-2 px-2 text-white">
          <div className="w-1.5 h-6 bg-cyan-400 rounded-full" />
          Emergency Patient Intake
        </h3>

        <div className="liquid-glass rounded-3xl p-8 border border-white/5 space-y-5 shadow-2xl">
          {/* Patient Info Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                <Calendar size={10} /> Age
              </label>
              <input
                type="number"
                min={1} max={120}
                placeholder="e.g. 45"
                value={age}
                onChange={(e) => setAge(e.target.value === '' ? '' : parseInt(e.target.value))}
                className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-cyan-400/50"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                <User size={10} /> Gender
              </label>
              <div className="relative">
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full appearance-none bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 pr-10 text-white text-sm focus:outline-none focus:border-cyan-400/50"
                >
                  <option>Male</option>
                  <option>Female</option>
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Symptoms Textarea */}
          <div className="relative group">
            <textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              className="w-full bg-slate-900/50 border border-white/10 rounded-2xl p-6 min-h-[200px] text-base text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/30 transition-all resize-none placeholder:text-slate-600"
              placeholder="Describe patient symptoms in detail, or use the microphone..."
            />
            <button
              onClick={handleStartRecording}
              disabled={isRecording}
              className={`absolute top-4 right-4 p-4 rounded-full transition-all shadow-xl ${
                isRecording
                  ? 'bg-red-500 animate-pulse cursor-not-allowed'
                  : 'bg-cyan-500 hover:bg-cyan-400 border-4 border-slate-950'
              }`}
            >
              {isRecording ? <MicOff size={22} className="text-white" /> : <Mic size={22} className="text-white" />}
            </button>
            <AnimatePresence>
              {isRecording && (
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="absolute bottom-5 left-5 flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                  <span className="text-[10px] font-black text-red-400 uppercase tracking-[0.2em]">Live Transcribing...</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Error */}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs font-bold">
              ⚠ {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            onClick={() => processSymptoms()}
            disabled={isProcessing || !symptoms.trim()}
            className="w-full py-5 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 disabled:from-slate-800 disabled:to-slate-900 disabled:text-slate-600 rounded-2xl text-slate-950 font-black text-lg transition-all flex items-center justify-center gap-3 shadow-lg shadow-cyan-500/20 active:scale-[0.98]"
          >
            {isProcessing ? <Loader2 className="animate-spin" size={24} /> : <Stethoscope size={24} />}
            {isProcessing ? 'AI ANALYZING...' : 'ANALYZE SYMPTOMS'}
          </button>
        </div>
      </div>

      {/* ── RIGHT: Results ── */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold flex items-center gap-2 px-2 text-white">
          <div className="w-1.5 h-6 bg-emerald-400 rounded-full" />
          AI Diagnostic Insight
        </h3>

        <AnimatePresence mode="wait">
          {hasResult ? (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              {/* Header */}
              <div className="liquid-glass rounded-3xl p-6 border border-white/5 flex items-center gap-4">
                <div className="w-12 h-12 bg-cyan-400 rounded-2xl flex items-center justify-center text-slate-950 shrink-0">
                  <Bot size={26} />
                </div>
                <div>
                  <h4 className="text-base font-black text-white uppercase tracking-tight">Gemini AI Results</h4>
                  <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">
                    Patient: {age ? `${age}yr` : '?'} · {gender}
                  </p>
                </div>
              </div>

              {/* Diagnosis Cards */}
              {suggestions.map((diag, i) => {
                const style = PRIORITY_STYLES[diag.priority] || PRIORITY_STYLES.Stable;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`liquid-glass border p-5 rounded-3xl ${style.bg} transition-all`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${style.dot}`} />
                        <p className="font-black text-white text-sm">{diag.condition}</p>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-black ${style.text}`}>{Math.round(diag.probability * 100)}%</span>
                        <span className={`ml-2 text-[9px] font-black px-2 py-0.5 rounded uppercase ${style.text}`}>
                          {diag.priority}
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed ml-4">{diag.explanation}</p>
                    <div className="w-full bg-white/5 h-1 rounded-full mt-3 overflow-hidden ml-4">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.round(diag.probability * 100)}%` }}
                        transition={{ duration: 0.8, delay: i * 0.1 }}
                        className={`h-full ${style.dot}`}
                      />
                    </div>
                  </motion.div>
                );
              })}

              {/* Actions */}
              <div className="grid grid-cols-2 gap-4">
                <button className="py-4 bg-white/5 border border-white/10 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-all text-white text-xs uppercase tracking-widest">
                  <QrCode size={18} /> Print ID
                </button>
                <button
                  onClick={saveToBlockchain}
                  disabled={isSaving || savedToChain}
                  className={`py-4 rounded-2xl font-black flex items-center justify-center gap-2 transition-all text-xs uppercase tracking-widest ${
                    savedToChain
                      ? 'bg-emerald-400/20 text-emerald-400 border border-emerald-400/30 cursor-default'
                      : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/30'
                  }`}
                >
                  {isSaving ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : savedToChain ? (
                    <><CheckCircle2 size={18} /> Secured</>
                  ) : (
                    <><CheckCircle2 size={18} /> Save to Blockchain</>
                  )}
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-[460px] liquid-glass flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10"
            >
              {isProcessing ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full border-4 border-cyan-400/20 border-t-cyan-400 animate-spin" />
                    <Bot size={32} className="absolute inset-0 m-auto text-cyan-400" />
                  </div>
                  <p className="text-xs font-black uppercase tracking-widest text-white">AI Analyzing Symptoms...</p>
                  <p className="text-[10px] text-slate-500">Using Gemini 1.5 Flash</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 opacity-25">
                  <Bot size={64} className="text-slate-400" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-center px-12">
                    Fill in patient info and describe symptoms to generate AI diagnostic insights
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
