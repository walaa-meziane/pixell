import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, X, Maximize2, Minimize2, MessageSquare, Activity, Mic, Square } from 'lucide-react';
import { analyzePatientDossier } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  role: 'user' | 'ai';
  content: string;
}

interface MedicalAIChatbotProps {
  patient: any;
  onClose: () => void;
}

export default function MedicalAIChatbot({ patient, onClose }: MedicalAIChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: `Hello, I'm Samu AI. I've analyzed Dr. ${patient.last_name}'s dossier. How can I help you with this patient today?` }
  ]);
  const [input, setInput] = useState('');
  const inputRef = useRef('');
  const [loading, setLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [recording, setRecording] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current = input;
  }, [input]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (overrideInput?: string) => {
    const finalInput = overrideInput || input;
    if (!finalInput.trim() || loading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: finalInput }]);
    setLoading(true);

    try {
      const aiResponse = await analyzePatientDossier(patient, finalInput);
      setMessages(prev => [...prev, { role: 'ai', content: aiResponse }]);
      speak(aiResponse);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: "AI Error." }]);
    } finally {
      setLoading(false);
    }
  };

  const startRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Browser not supported");

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => {
      setRecording(true);
      setInput('');
    };

    recognition.onresult = (event: any) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        transcript += event.results[i][0].transcript;
      }
      setInput(transcript); // THIS IS THE "WRITING" PART
    };

    recognition.onerror = (event: any) => {
      setRecording(false);
      if (event.error === 'no-speech') return;
      if (event.error === 'not-allowed') {
        alert("Microphone access denied. Please allow microphone permissions in your browser.");
      } else {
        alert(`Voice recognition error: ${event.error}. Please use Chrome/Edge on localhost or HTTPS.`);
      }
    };
    recognition.onend = () => {
      setRecording(false);
      if (inputRef.current.trim()) {
        handleSend(inputRef.current);
      }
    };
    recognition.start();
  };

  const stopRecording = () => {
    setRecording(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={`fixed right-6 bottom-6 z-[200] liquid-glass border border-cyan-400/20 shadow-2xl flex flex-col transition-all duration-500 overflow-hidden ${
        isExpanded ? 'w-[500px] h-[700px] rounded-[40px]' : 'w-[350px] h-[500px] rounded-[32px]'
      }`}
    >
      <div className="p-4 bg-gradient-to-r from-cyan-500/20 to-transparent flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-cyan-400 flex items-center justify-center text-slate-950">
            <Bot size={24} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Samu AI</h4>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Voice Active</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setIsExpanded(!isExpanded)} className="p-2 text-slate-400 hover:text-white transition-colors">
            {isExpanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-rose-400 transition-colors">
            <X size={18} />
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-950/20">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${
              msg.role === 'user' ? 'bg-cyan-500 text-slate-950 font-bold rounded-tr-none' : 'bg-white/5 text-slate-200 border border-white/5 rounded-tl-none'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white/5 p-3 rounded-2xl rounded-tl-none border border-white/5 flex gap-1">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-100"></span>
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-200"></span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white/5 border-t border-white/5">
        <div className="flex gap-2">
          <button 
            onClick={recording ? stopRecording : startRecording}
            className={`p-3 rounded-xl transition-all ${recording ? 'bg-rose-500 animate-pulse text-white' : 'bg-white/5 text-slate-400 hover:text-cyan-400'}`}
          >
            {recording ? <Square size={20} /> : <Mic size={20} />}
          </button>
          <div className="relative flex-1">
            <input 
              className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-xs text-white focus:outline-none focus:border-cyan-400/50"
              placeholder={recording ? "Typing what you say..." : "Ask AI..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              disabled={recording}
            />
            <button 
              onClick={() => handleSend()}
              disabled={loading || !input.trim() || recording}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-cyan-400 text-slate-950 rounded-lg"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
