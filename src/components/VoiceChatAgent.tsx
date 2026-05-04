import React, { useState, useRef, useEffect, useCallback } from "react";
import { getAgentResponse } from "../services/geminiService";
import { DiagnosisSuggestion } from "../types";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  role: "user" | "agent";
  text: string;
  timestamp: Date;
  diagnoses?: DiagnosisSuggestion[];
  isVoice?: boolean;
}

type RecordingState = "idle" | "recording" | "processing";

// ─── Priority Badge ───────────────────────────────────────────────────────────

const priorityConfig = {
  Critical: { bg: "bg-red-100 dark:bg-red-900/30", text: "text-red-700 dark:text-red-300", dot: "bg-red-500" },
  Urgent:   { bg: "bg-amber-100 dark:bg-amber-900/30", text: "text-amber-700 dark:text-amber-300", dot: "bg-amber-500" },
  Stable:   { bg: "bg-emerald-100 dark:bg-emerald-900/30", text: "text-emerald-700 dark:text-emerald-300", dot: "bg-emerald-500" },
};

function PriorityBadge({ priority }: { priority: string }) {
  const cfg = priorityConfig[priority as keyof typeof priorityConfig] ?? priorityConfig.Stable;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.bg} ${cfg.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {priority}
    </span>
  );
}

// ─── Diagnosis Card ───────────────────────────────────────────────────────────

function DiagnosisCard({ d }: { d: DiagnosisSuggestion, key?: any }) {
  const pct = Math.round(d.probability * 100);
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-sm text-gray-900 dark:text-white">{d.condition}</span>
        <PriorityBadge priority={d.priority} />
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-sky-500 transition-all duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="text-xs text-gray-500 dark:text-gray-400 w-8 text-right">{pct}%</span>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{d.explanation}</p>
    </div>
  );
}

// ─── Message Bubble ───────────────────────────────────────────────────────────

function MessageBubble({ msg }: { msg: Message, key?: any }) {
  const isAgent = msg.role === "agent";
  return (
    <div className={`flex gap-3 ${isAgent ? "" : "flex-row-reverse"}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
        isAgent
          ? "bg-sky-100 dark:bg-sky-900 text-sky-600 dark:text-sky-300"
          : "bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300"
      }`}>
        {isAgent ? "AI" : "You"}
      </div>

      <div className={`max-w-[80%] space-y-2 ${isAgent ? "" : "items-end flex flex-col"}`}>
        {/* Text bubble */}
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isAgent
            ? "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-100 rounded-tl-sm"
            : "bg-sky-500 text-white rounded-tr-sm"
        }`}>
          {msg.isVoice && (
            <span className="inline-flex items-center gap-1 text-xs opacity-70 mb-1">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/>
              </svg>
              Voice
            </span>
          )}
          {msg.text}
        </div>

        {/* Diagnoses */}
        {msg.diagnoses && msg.diagnoses.length > 0 && (
          <div className="space-y-2 w-full">
            <p className="text-xs text-gray-400 dark:text-gray-500 px-1">Differential Diagnoses</p>
            {msg.diagnoses.map((d, i) => <DiagnosisCard key={i} d={d} />)}
          </div>
        )}

        <span className="text-[10px] text-gray-400 dark:text-gray-500 px-1">
          {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
    </div>
  );
}

// ─── Waveform Animation ───────────────────────────────────────────────────────

function Waveform({ active }: { active: boolean }) {
  return (
    <div className="flex items-center gap-[3px] h-5">
      {[0.6, 1, 0.75, 1, 0.5, 0.85, 0.65].map((scale, i) => (
        <div
          key={i}
          className={`w-[3px] rounded-full bg-sky-400 transition-all ${active ? "animate-pulse" : ""}`}
          style={{
            height: active ? `${Math.round(scale * 20)}px` : "4px",
            animationDelay: `${i * 80}ms`,
            animationDuration: "600ms",
          }}
        />
      ))}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function VoiceChatAgent() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "0",
      role: "agent",
      text: "Hello! I'm Samu AI. Describe your symptoms by typing or using the microphone.",
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText]       = useState("");
  const [recordState, setRecordState]   = useState<RecordingState>("idle");
  const [isSpeaking, setIsSpeaking]     = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isLoading, setIsLoading]       = useState(false);

  const bottomRef    = useRef<HTMLDivElement>(null);
  const mediaRecRef  = useRef<MediaRecorder | null>(null);
  const chunksRef    = useRef<BlobPart[]>([]);
  const synthRef     = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ── Speech-to-Text (Web Speech API) ────────────────────────────────────────

  const startVoiceInput = useCallback(async () => {
    if (recordState !== "idle") return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onstart = () => {
        setRecordState("recording");
      };

      recognition.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript;
        setRecordState("idle");
        if (transcript) {
          handleSend(transcript, true);
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech Recognition Error:", event.error);
        setRecordState("idle");
        if (event.error === 'no-speech') {
          alert("No speech detected. Try speaking closer to the mic.");
        }
      };

      recognition.onend = () => {
        setRecordState("idle");
      };

      try {
        recognition.start();
      } catch (err) {
        console.error("Recognition start failed:", err);
        setRecordState("idle");
      }
      return;
    }

    // Fallback if SpeechRecognition is not available
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecRef.current = recorder;

      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setRecordState("idle");
        setInputText("(Transcription unavailable — Web Speech API not supported in this browser)");
      };

      recorder.start();
      setRecordState("recording");
    } catch (err) {
      console.error("Mic access error:", err);
      alert("Microphone access denied or unavailable.");
    }
  }, [recordState, handleSend]);

  const stopVoiceInput = useCallback(() => {
    mediaRecRef.current?.stop();
  }, []);

  // ── Text-to-Speech ──────────────────────────────────────────────────────────

  const speak = useCallback((text: string) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang  = "en-US";
    utt.rate  = 1;
    utt.pitch = 1;
    utt.onstart = () => setIsSpeaking(true);
    utt.onend   = () => setIsSpeaking(false);
    utt.onerror = () => setIsSpeaking(false);
    synthRef.current = utt;
    window.speechSynthesis.speak(utt);
  }, [voiceEnabled]);

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  // ── Send Message ────────────────────────────────────────────────────────────

  const handleSend = useCallback(async (text: string, isVoice = false) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    setInputText("");

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: trimmed,
      timestamp: new Date(),
      isVoice,
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {

      const result = await getAgentResponse(trimmed);
      const content = result.content;

      const agentMsg: Message = {
        id: Date.now().toString() + "a",
        role: "agent",
        text: content.text || "I've analyzed your input.",
        timestamp: new Date(),
        diagnoses: content.diagnoses || [],
      };

      setMessages((prev) => [...prev, agentMsg]);
      speak(agentMsg.text);
    } catch (err: any) {
      const errMsg: Message = {
        id: Date.now().toString() + "err",
        role: "agent",
        text: `Error: ${err.message || "Something went wrong."}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, speak]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(inputText);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900">

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-sky-500 flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
            </svg>
          </div>
          <div>
            <p className="font-semibold text-sm text-gray-900 dark:text-white">Samu AI</p>
            <p className="text-xs text-emerald-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse" />
              Online
            </p>
          </div>
        </div>

        {/* Voice toggle */}
        <button
          onClick={() => { setVoiceEnabled((v) => !v); if (isSpeaking) stopSpeaking(); }}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
            voiceEnabled
              ? "bg-sky-100 dark:bg-sky-900/40 text-sky-600 dark:text-sky-300"
              : "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
          }`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            {voiceEnabled
              ? <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
              : <><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></>
            }
          </svg>
          {voiceEnabled ? "Voice On" : "Voice Off"}
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} msg={msg} />
        ))}

        {/* Typing indicator */}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-sky-100 dark:bg-sky-900 flex items-center justify-center text-xs font-semibold text-sky-600 dark:text-sky-300 shrink-0">AI</div>
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
              {[0, 150, 300].map((delay) => (
                <span key={delay} className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-bounce" style={{ animationDelay: `${delay}ms` }} />
              ))}
            </div>
          </div>
        )}

        {/* Speaking indicator */}
        {isSpeaking && (
          <div className="flex items-center justify-center gap-2 py-1">
            <Waveform active />
            <span className="text-xs text-sky-500">Speaking…</span>
            <button onClick={stopSpeaking} className="text-xs text-red-400 underline">Stop</button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">

        {/* Recording indicator */}
        {recordState === "recording" && (
          <div className="flex items-center gap-2 mb-2 px-1">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs text-red-500 font-medium">Recording… (speak now)</span>
          </div>
        )}
        {recordState === "processing" && (
          <div className="flex items-center gap-2 mb-2 px-1">
            <span className="text-xs text-gray-400">Processing audio…</span>
          </div>
        )}

        <div className="flex items-end gap-2">
          <textarea
            rows={1}
            placeholder="Describe your symptoms…"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={onKeyDown}
            className="flex-1 resize-none rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition min-h-[42px] max-h-[120px]"
            style={{ lineHeight: "1.5" }}
          />

          {/* Mic button */}
          <button
            onClick={recordState === "recording" ? stopVoiceInput : startVoiceInput}
            disabled={recordState === "processing" || isLoading}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shrink-0 ${
              recordState === "recording"
                ? "bg-red-500 hover:bg-red-600 scale-110 shadow-lg shadow-red-500/30"
                : "bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
            }`}
          >
            {recordState === "recording" ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                <rect x="6" y="6" width="12" height="12" rx="2"/>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2H3v2a9 9 0 0 0 8 8.94V23h2v-2.06A9 9 0 0 0 21 12v-2h-2z"/>
              </svg>
            )}
          </button>

          {/* Send button */}
          <button
            onClick={() => handleSend(inputText)}
            disabled={!inputText.trim() || isLoading}
            className="w-10 h-10 rounded-full bg-sky-500 hover:bg-sky-600 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all shrink-0"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
