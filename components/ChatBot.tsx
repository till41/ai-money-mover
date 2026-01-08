
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
// Removed missing/unused imports PaymentDetails and UserAccount to fix compilation error

const API_BASE = "http://87.106.4.99:3000";

const ChatBot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'bot'; text: string; showRescue?: boolean; isSystem?: boolean }[]>([
    { 
      role: 'bot', 
      text: '### DIAGNOSEMODUS AKTIV\n\nDein Server läuft auf **87.106.4.99:3000**. Wenn die Status-Lampe oben links rot ist, tippe "RESCUE" für die Firewall-Befehle.' 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    const msg = input.trim();
    if (!msg) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: msg }]);

    if (msg.toUpperCase() === 'RESCUE') {
      setMessages(prev => [...prev, { 
        role: 'bot', 
        text: '### ALMALINUX 9 RESCUE PROTOKOLL\n\nFühre diese Befehle als root in deinem Terminal aus:\n\n1️⃣ **Port 3000 in der Firewall öffnen:**\n`firewall-cmd --permanent --add-port=3000/tcp` \n`firewall-cmd --reload` \n\n2️⃣ **SELinux Fix (Falls nötig):**\n`setsebool -P httpd_can_network_connect 1` \n\n3️⃣ **Backend prüfen:**\n`curl http://localhost:3000/check-status/ping` \n\nSollte es dann immer noch rot sein, lädst du die App vermutlich über HTTPS, was die Verbindung zur HTTP-IP blockiert.',
        showRescue: true 
      }]);
      return;
    }

    setIsLoading(true);
    try {
      // Use the latest client initialization and generateContent method
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: msg,
        config: { 
          systemInstruction: "Du bist der AIMM Concierge. Der Server des Nutzers läuft auf 87.106.4.99:3000 unter AlmaLinux 9. Sei technisch präzise." 
        }
      });
      // Extract text directly from the response object
      setMessages(prev => [...prev, { role: 'bot', text: response.text || "Synchronisation läuft..." }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'bot', text: "Fehler: Backend auf 87.106.4.99:3000 nicht erreichbar.", isSystem: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-6 left-6 z-[200]">
        {isOpen ? (
          <div className="w-[350px] sm:w-[400px] h-[550px] bg-black border border-[#d4af37]/30 rounded-[2.5rem] flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-bottom-5">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-[#d4af37]/5">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-[#d4af37] rounded-full animate-pulse" />
                <span className="text-[10px] text-[#d4af37] font-bold uppercase tracking-widest">AIMM System Concierge</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white transition-colors">✕</button>
            </div>
            
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-2xl text-xs leading-relaxed ${
                    m.isSystem ? 'bg-red-900/10 text-red-400 border border-red-500/20 italic' :
                    m.role === 'user' ? 'bg-white/5 text-gray-300 border border-white/10' : 
                    'bg-[#0a0a0a] text-gray-200 border border-[#d4af37]/20'
                  }`}>
                    <div className="whitespace-pre-wrap">{m.text}</div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-[#0a0a0a] p-3 rounded-2xl border border-white/5 animate-pulse text-[10px] text-gray-500">
                    Analysiere...
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-6 border-t border-white/5 bg-black/50 flex gap-2">
              <input 
                value={input} 
                onChange={e => setInput(e.target.value)} 
                onKeyDown={e => e.key === 'Enter' && handleSend()} 
                className="flex-1 bg-white/5 border border-white/10 rounded-xl p-3 text-xs outline-none focus:border-[#d4af37] text-white placeholder:text-gray-800" 
                placeholder="RESCUE tippen..." 
              />
              <button onClick={handleSend} className="bg-[#d4af37] text-black px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:scale-105 transition-all">Senden</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setIsOpen(true)} className="w-14 h-14 bg-[#d4af37] rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(212,175,55,0.3)] hover:scale-110 active:scale-95 transition-all">
            <svg className="w-7 h-7 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </button>
        )}
      </div>
    </>
  );
};

export default ChatBot;
