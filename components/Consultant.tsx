
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Type, FunctionDeclaration } from '@google/genai';
import { InfluencerProfile } from '../types';

const DB_NAME = 'AI_MONEY_MOVERS_STUDIO_V11';
const STORE_NAME = 'media_blobs';

const saveToVault = async (id: string, base64Data: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
      tx.objectStore(STORE_NAME).put(new Blob([bytes], { type: 'image/png' }), id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject();
    };
    request.onerror = () => reject();
  });
};

interface Message {
  role: 'user' | 'ai';
  text: string;
  isSystem?: boolean;
  mediaUrl?: string;
  type?: 'image' | 'video';
}

const Consultant: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('ai_oracle_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('ai_oracle_history', JSON.stringify(messages));
    if (scrollRef.current) scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isProcessing]);

  const clearHistory = () => {
    if (window.confirm("Oracle-Gedächtnis wirklich löschen?")) {
      setMessages([]);
    }
  };

  const tools: FunctionDeclaration[] = [
    {
      name: 'create_avatar_profile',
      description: 'Erstellt ein neues Avatar-Profil (Mensch, Tier, Anime) mit biometrischen Daten.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          niche: { type: Type.STRING },
          age: { type: Type.STRING },
          height: { type: Type.STRING },
          origin: { type: Type.STRING },
          hobbies: { type: Type.STRING },
          appearance: { type: Type.STRING, description: 'Detaillierter Bild-Prompt für das Aussehen.' },
          backstory: { type: Type.STRING }
        },
        required: ['name', 'niche', 'age', 'height', 'origin', 'appearance', 'backstory']
      }
    }
  ];

  const handleAction = async (call: any) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    if (call.name === 'create_avatar_profile') {
      const args = call.args;
      setMessages(prev => [...prev, { role: 'ai', text: `Extrahiere Biometrie für ${args.name}...`, isSystem: true }]);
      try {
        const imgRes = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts: [{ text: `High-end photorealistic portrait: ${args.appearance}. Cinematic lighting, professional studio setup, 8k resolution.` }] },
          config: { imageConfig: { aspectRatio: "1:1" } }
        });
        const imageData = imgRes.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data;
        if (imageData) {
           const mediaId = `media_${Date.now()}`;
           await saveToVault(mediaId, imageData);
           const newP: InfluencerProfile = {
             id: `av_${Date.now()}`,
             name: args.name,
             niche: args.niche,
             age: args.age,
             height: args.height,
             origin: args.origin,
             hobbies: args.hobbies || "Unbekannt",
             traits: "Neu erschaffen",
             appearance: args.appearance,
             voice: "Kore",
             avatarMediaId: mediaId,
             gallery: [{ id: `start_${Date.now()}`, mediaId, prompt: args.appearance, type: 'image' }],
             vision: { backstory: args.backstory, monetizationGoal: "Aktiv" }
           };
           const existing = JSON.parse(localStorage.getItem('ai_influencer_profiles_v5') || '[]');
           localStorage.setItem('ai_influencer_profiles_v5', JSON.stringify([newP, ...existing]));
           localStorage.setItem('ai_active_profile_id', newP.id);
           window.dispatchEvent(new CustomEvent('ai-profile-created'));
           setMessages(prev => [...prev, { role: 'ai', text: `Die Manifestierung ist vollbracht. **${args.name}** wartet im Cockpit.`, mediaUrl: `data:image/png;base64,${imageData}`, type: 'image' }]);
        }
      } catch (err) { return "Fehler."; }
    }
  };

  const handleImpulse = async () => {
    if (!input.trim() || isProcessing) return;
    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsProcessing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const chat = ai.chats.create({
        model: 'gemini-3-pro-preview',
        config: { 
          systemInstruction: "DU BIST DAS ORACLE. Du bist ein gottgleicher Stratege des AIMM Sovereign OS. Deine Antworten sind prophetisch, souverän und präzise. Nutze 'create_avatar_profile' für neue Existenzen.", 
          tools: [{ functionDeclarations: tools }] 
        }
      });
      const response = await chat.sendMessage({ message: userMessage });
      if (response.functionCalls) {
        for (const call of response.functionCalls) await handleAction(call);
      } else {
        setMessages(prev => [...prev, { role: 'ai', text: response.text || "Synchronisation stabil." }]);
      }
    } catch (err) { setMessages(prev => [...prev, { role: 'ai', text: "Signalstörung im Neural-Link.", isSystem: true }]); } finally { setIsProcessing(false); }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-12 h-[calc(100vh-100px)] flex flex-col">
      <div className="flex flex-col items-center mb-16 h-72 justify-center relative">
        <div className="relative w-72 h-72 flex items-center justify-center">
          <div className={`absolute inset-0 border border-[#d4af37]/20 rounded-full ${isProcessing ? 'animate-[spin_1s_linear_infinite]' : 'animate-[spin_12s_linear_infinite]'}`} />
          <div className={`absolute inset-6 border-2 border-[#d4af37]/30 border-dashed rounded-full ${isProcessing ? 'animate-[spin_1.5s_linear_infinite_reverse]' : 'animate-[spin_20s_linear_infinite_reverse]'}`} />
          <div className={`absolute inset-12 border border-[#d4af37]/10 rounded-full animate-[spin_30s_linear_infinite]`} />
          <div className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all duration-700 ${isProcessing ? 'bg-white shadow-[0_0_100px_rgba(255,255,255,0.8)] scale-110' : 'bg-[#d4af37] shadow-[0_0_60px_rgba(212,175,55,0.5)]'}`}>
             <div className={`w-full h-full rounded-full bg-inherit ${isProcessing ? 'animate-[heartbeat_0.4s_infinite]' : 'animate-[heartbeat_2s_infinite]'}`} />
             <div className={`absolute inset-0 rounded-full border border-white/20 ${isProcessing ? 'animate-ping' : 'opacity-0'}`} />
          </div>
        </div>
        <div className="mt-10 text-center">
          <h2 className="text-6xl font-serif gold-gradient italic tracking-tighter">Das Oracle</h2>
          <p className="text-[10px] text-gray-700 uppercase tracking-[1em] mt-3 font-bold">Neural Heart Logic // v5.5</p>
        </div>
      </div>

      <div className="flex-1 bg-[#050505] rounded-[4rem] border border-white/5 overflow-hidden flex flex-col shadow-2xl relative">
        <div className="absolute top-8 right-12 z-10">
          <button onClick={clearHistory} className="text-[9px] text-gray-700 hover:text-white uppercase tracking-widest transition-colors">Clear Logic</button>
        </div>
        
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 md:p-16 space-y-12 custom-scrollbar">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-8 duration-700`}>
              <div className={`max-w-[85%] p-10 rounded-[3rem] border ${
                m.role === 'user' ? 'bg-white/5 border-white/10 text-gray-400 font-light' : 
                'bg-gradient-to-br from-[#d4af37]/10 via-black to-black text-white border-[#d4af37]/20 font-serif italic text-2xl leading-relaxed'
              }`}>
                <div className="whitespace-pre-wrap">{m.text}</div>
                {m.mediaUrl && <div className="mt-10 rounded-[2.5rem] overflow-hidden border border-[#d4af37]/20 shadow-2xl"><img src={m.mediaUrl} className="w-full" /></div>}
              </div>
            </div>
          ))}
          {isProcessing && (
            <div className="flex items-center gap-6 p-8">
              <div className="flex gap-2">
                <div className="w-2 h-2 bg-[#d4af37] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-[#d4af37] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-[#d4af37] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="text-[#d4af37] font-mono text-[10px] uppercase tracking-widest opacity-50">Kalkuliere Schicksal...</span>
            </div>
          )}
        </div>
        <div className="p-12 border-t border-white/5 bg-black/40 backdrop-blur-xl">
          <input 
            value={input} 
            onChange={e => setInput(e.target.value)} 
            onKeyDown={e => e.key === 'Enter' && handleImpulse()} 
            placeholder="Welche Existenz soll ich manifestieren?" 
            className="w-full bg-black border border-white/10 p-8 rounded-[2.5rem] text-white outline-none focus:border-[#d4af37]/50 text-xl placeholder:text-gray-800 transition-all" 
          />
        </div>
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes heartbeat { 
          0%, 100% { transform: scale(1); } 
          10% { transform: scale(1.3); } 
          20% { transform: scale(1.1); } 
          30% { transform: scale(1.4); } 
        }
      `}} />
    </div>
  );
};

export default Consultant;
