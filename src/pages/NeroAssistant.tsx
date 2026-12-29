import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Send, Sparkles, Trash2, Volume2, VolumeX } from 'lucide-react';
import { NeroMascot } from '../components/NeroMascot';
import { smartHomeApi } from '../services/api';
import { ChatMessage, NeroState } from '../types';

export const NeroAssistant: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [suggested, setSuggested] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [neroState, setNeroState] = useState<NeroState>('idle');
  const [thinking, setThinking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    setVoiceSupported(Boolean(SpeechRec));
    smartHomeApi.getNeroHistory().then((res) => {
      setMessages(res.messages || []);
      setSuggested(res.suggested_commands || []);
    });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  const speakText = (text: string) => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/\*\*/g, '').replace(/•/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.rate = 1.02;
    utter.onstart = () => setNeroState('speaking');
    utter.onend = () => setNeroState('idle');
    window.speechSynthesis.speak(utter);
  };

  const sendMessage = async (textToSend?: string) => {
    const content = (textToSend ?? input).trim();
    if (!content || thinking) return;

    setInput('');
    setMessages((prev) => [...prev, { sender: 'user', message: content, timestamp: new Date().toISOString() }]);
    setThinking(true);
    setNeroState('thinking');

    try {
      const res = await smartHomeApi.sendNeroMessage(content);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'nero',
          message: res.reply,
          intent: res.intent,
          nero_state: res.nero_state,
          timestamp: res.timestamp,
        },
      ]);
      setNeroState(res.nero_state || 'idle');
      if (voiceEnabled) speakText(res.reply);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'nero',
          message: 'I encountered a connection error reaching the SmartHome AI backend. Please verify the API server is running.',
          nero_state: 'warning',
        },
      ]);
      setNeroState('warning');
    } finally {
      setThinking(false);
    }
  };

  const toggleMicrophone = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;
    if (listening) {
      setListening(false);
      return;
    }
    const recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    setListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setListening(false);
      sendMessage(transcript);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const handleClear = async () => {
    await smartHomeApi.clearNeroHistory();
    setMessages([]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)] min-h-[620px]">
      {/* Left NERO Persona Panel */}
      <div className="glass-card p-6 flex flex-col items-center justify-between text-center">
        <div className="space-y-4 w-full">
          <div className="flex items-center justify-between w-full">
            <span className="badge-sim">Intent-Driven AI</span>
            <button
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-all ${
                voiceEnabled
                  ? 'bg-blue-50 border-blue-300 text-blue-700'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
              title="Toggle Text-to-Speech"
            >
              {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              {voiceEnabled ? 'Voice ON' : 'Voice OFF'}
            </button>
          </div>

          <div className="py-3">
            <NeroMascot size="xl" state={neroState} showBadge />
          </div>

          <div>
            <h1 className="text-2xl font-display font-bold text-slate-900">NERO AI Assistant</h1>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Connected directly to your live SQLite smart home, Fuzzy Logic engine, Supervised ML & ANN predictors,
              and K-Means clustering profiles.
            </p>
          </div>
        </div>

        {/* Suggested Commands */}
        <div className="w-full text-left mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" /> Suggested Commands
          </p>
          <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
            {suggested.map((cmd) => (
              <button
                key={cmd}
                onClick={() => sendMessage(cmd)}
                className="w-full text-left text-xs px-3 py-2 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200/80 hover:border-blue-300 text-slate-700 hover:text-blue-800 transition-all"
              >
                {cmd}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Chat Interface */}
      <div className="lg:col-span-2 glass-card flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div>
            <h2 className="text-sm font-display font-semibold text-slate-900">NERO Conversation Console</h2>
            <p className="text-[11px] text-slate-500">
              {voiceSupported
                ? 'Browser Speech-to-Text & Text-to-Speech ready'
                : 'Text mode active (Speech API unavailable in this browser)'}
            </p>
          </div>
          <button onClick={handleClear} className="btn-secondary !py-1.5 !px-3 text-xs">
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/30">
          {messages.map((m, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className={`flex items-end gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender === 'nero' && <NeroMascot size="sm" state={m.nero_state || 'idle'} className="mb-0.5" />}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  m.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-br-sm shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-xs'
                }`}
              >
                {m.sender === 'nero' && m.intent && (
                  <span className="inline-block text-[10px] uppercase tracking-wider text-blue-600 font-semibold mb-1">
                    NERO • {m.intent.replace(/_/g, ' ')}
                  </span>
                )}
                <p>{m.message}</p>
              </div>
            </motion.div>
          ))}

          {thinking && (
            <div className="flex items-center gap-2.5">
              <NeroMascot size="sm" state="thinking" />
              <div className="bg-white border border-blue-200 rounded-2xl px-4 py-3 text-xs text-blue-700 flex items-center gap-2 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-sky-500 animate-bounce [animation-delay:150ms]" />
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:300ms]" />
                <span>NERO is querying backend AI modules...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-4 border-t border-slate-100 bg-white flex items-center gap-2.5"
        >
          <button
            type="button"
            disabled={!voiceSupported}
            onClick={toggleMicrophone}
            className={`p-2.5 rounded-xl border transition-all ${
              listening
                ? 'bg-rose-50 border-rose-400 text-rose-600 animate-pulse'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:border-blue-300 disabled:opacity-40'
            }`}
            title={voiceSupported ? 'Speak command' : 'Speech recognition not supported in this browser'}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            className="input-dark flex-1"
            placeholder="Ask NERO about energy consumption, room temperatures, or AI forecasts..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          <button type="submit" disabled={thinking || !input.trim()} className="btn-primary">
            <Send className="w-4 h-4" /> Send
          </button>
        </form>
      </div>
    </div>
  );
};
