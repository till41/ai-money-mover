
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';

interface Message {
  role: 'user' | 'director';
  text: string;
  type?: 'prompt' | 'script' | 'hybrid';
}

const Director: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('ai_director_history');
    return saved ? JSON.parse(saved) : [
      { 
        role: 'director', 
        text: 'Ich bin dein Chef-Regisseur. \n\nWas ist dein Ziel? \n1. Eine neue Existenz erschaffen? (Ich gebe dir den [ORACLE PROMPT])\n2. Content produzieren? (Ich schreibe dir das [SKRIPT])\n\nBeschreibe mir deine Vision.',
        type: 'hybrid'
      }
    ];
  });
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('ai_director_history', JSON.stringify(messages));
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const clearHistory = () => {
    if (window.confirm("Regie-Archiv wirklich löschen?")) {
      const initial = [{ role: 'director', text: 'Archiv bereinigt. Neue Strategie wird erwartet.' }];
      setMessages(initial as Message[]);
    }
  };

  const handleConsult = async () => {
    if (!input.trim() || isProcessing) return;
    const userRequest = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: 'user', text: userRequest }]);
    setIsProcessing(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Du bist der Chef-Regisseur (Director). 
        ENTSCHEIDUNGS-LOGIK:
        1. Wenn der Nutzer eine neue Person, Charakter, Influencer oder Idee beschreibt, erstelle primär einen [ORACLE PROMPT]. 
           Dieser Prompt muss Name, Nische und biometrische Details (Appearance) enthalten, damit das Oracle den Avatar erschaffen kann.
        2. Nur wenn der Nutzer explizit nach Content, Video, Skript, Sprechen oder einem Reel fragt, erstelle ein [SKRIPT].
        3. Nutze für Skripte das "Kinetik-Format" (Text für Bild + Audio), da es kostenlos ist.

        Nutzer-Vision: ${userRequest}`,
        config: { 
          systemInstruction: "Sei präzise und autoritär. Trenne klar zwischen [ORACLE PROMPT] (für neue Seelen) und [SKRIPT] (für Content). Wenn du unsicher bist, gib dem Nutzer beides." 
        }
      });
      
      const text = response.text || "Verbindung zur Regie unterbrochen.";
      let type: 'prompt' | 'script' | 'hybrid' = 'hybrid';
      if (text.includes('[ORACLE PROMPT]') && !text.includes('[SKRIPT]')) type = 'prompt';
      if (text.includes('[SKRIPT]') && !text.includes('[ORACLE PROMPT]')) type = 'script';

      setMessages(prev => [...prev, { 
        role: 'director', 
        text: text,
        type: type
      }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'director', text: "Kritischer Fehler in der Regie-Zentrale." }]);
    } finally { setIsProcessing(false); }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-12 h-[calc(100vh-120px)] flex flex-col">
      <div className="flex-1 bg-[#050505] rounded-[3rem] border border-white/5 overflow-hidden flex flex-col shadow-2xl relative">
        <div className="absolute top-8 right-12 z-10">
          <button onClick={clearHistory} className="text-[9px] text-gray-600 hover:text-red-500 uppercase tracking-widest transition-colors">Verlauf löschen</button>
        </div>
        
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-12 custom-scrollbar">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in duration-500`}>
              <div className={`max-w-[85%] p-10 rounded-[3rem] border ${
                m.role === 'user' ? 'bg-white/5 border-white/10 text-gray-400 text-sm' : 
                'bg-gradient-to-br from-[#d4af37]/10 to-transparent text-white border-[#d4af37]/20 font-serif italic text-xl leading-relaxed'
              }`}>
                {m.type === 'prompt' && (
                  <div className="text-[10px] text-[#d4af37] font-mono uppercase mb-4 tracking-[0.3em] flex items-center gap-2">
                    <span className="w-2 h-2 bg-[#d4af37] rounded-full animate-pulse" />
                    [ Manifestations-Befehl ]
                  </div>
                )}
                {m.type === 'script' && (
                  <div className="text-[10px] text-blue-400 font-mono uppercase mb-4 tracking-[0.3em] flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                    [ Produktions-Skript ]
                  </div>
                )}
                <div className="whitespace-pre-wrap">{m.text}</div>
              </div>
            </div>
          ))}
          {isProcessing && (
            <div className="px-8 flex items-center gap-4">
              <div className="w-1 h-1 bg-[#d4af37] rounded-full animate-ping" />
              <div className="text-[10px] text-[#d4af37] font-mono animate-pulse uppercase tracking-[0.4em]">
                Director evaluiert Strategie...
              </div>
            </div>
          )}
        </div>
        <div className="p-12 border-t border-white/5 bg-black/40 backdrop-blur-xl flex gap-6">
          <input 
            value={input} 
            onChange={e => setInput(e.target.value)} 
            onKeyDown={e => e.key === 'Enter' && handleConsult()} 
            placeholder="Vision beschreiben (z.B. 'Erstelle eine Fitness-Influencerin' oder 'Schreib ein Skript')..." 
            className="flex-1 bg-black border border-white/10 p-7 rounded-3xl text-white outline-none focus:border-[#d4af37]/50 text-lg transition-all" 
          />
          <button 
            onClick={handleConsult} 
            disabled={isProcessing}
            className="bg-[#d4af37] text-black px-10 py-7 rounded-3xl font-bold uppercase text-[11px] tracking-widest shadow-xl shadow-[#d4af37]/20 active:scale-95 transition-all disabled:opacity-50"
          >
            Senden
          </button>
        </div>
      </div>
    </div>
  );
};

export default Director;
