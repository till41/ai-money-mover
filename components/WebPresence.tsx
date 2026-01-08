
import React, { useState, useEffect } from 'react';
import { InfluencerProfile } from '../types';

const WebPresence: React.FC = () => {
  const [activeProfile, setActiveProfile] = useState<InfluencerProfile | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem('ai_influencer_profiles_v5');
    if (raw) {
      const parsed = JSON.parse(raw);
      const activeId = localStorage.getItem('ai_active_profile_id');
      const found = parsed.find((p: any) => p.id === activeId);
      setActiveProfile(found || null);
    }
    
    const handleUpdate = () => {
      const raw = localStorage.getItem('ai_influencer_profiles_v5');
      if (raw) {
        const parsed = JSON.parse(raw);
        const activeId = localStorage.getItem('ai_active_profile_id');
        setActiveProfile(parsed.find((p: any) => p.id === activeId) || null);
      }
    };
    window.addEventListener('ai-profile-created', handleUpdate);
    return () => window.removeEventListener('ai-profile-created', handleUpdate);
  }, []);

  if (!activeProfile) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center text-center">
        <h3 className="text-3xl font-serif gold-gradient italic mb-4">KEINE PERSONA AKTIV</h3>
        <p className="text-gray-500 uppercase tracking-widest text-[10px]">Wähle im Cockpit eine Persona aus, um ihre digitale Kathedrale zu betreten.</p>
      </div>
    );
  }

  const hasWeb = activeProfile.webPresence;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-12 animate-in fade-in duration-1000">
      <div className="flex justify-between items-end mb-12 border-b border-white/10 pb-8">
        <div>
          <h2 className="text-5xl font-serif gold-gradient italic tracking-tighter mb-2">Web Presence</h2>
          <p className="text-[10px] text-gray-500 uppercase tracking-[0.4em]">Digitale Souveränität für {activeProfile.name}</p>
        </div>
        <div className="flex gap-4">
          <button onClick={() => window.dispatchEvent(new CustomEvent('switch-tab', { detail: 'CONSULTANT' }))} className="px-6 py-3 bg-[#d4af37]/10 border border-[#d4af37]/30 text-[#d4af37] text-[10px] font-bold uppercase tracking-widest rounded-xl">Oracle befragen</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Preview Panel */}
        <div className="lg:col-span-8">
          <div className="bg-[#050505] border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl aspect-[16/10] relative group">
            {hasWeb ? (
              <iframe 
                title="Preview"
                srcDoc={`
                  <html>
                    <head><style>${activeProfile.webPresence?.css}</style></head>
                    <body>${activeProfile.webPresence?.html}</body>
                  </html>
                `}
                className="w-full h-full border-none"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center space-y-6 bg-black">
                <div className="w-16 h-16 border border-[#d4af37]/20 rounded-full flex items-center justify-center animate-pulse">
                  <div className="w-2 h-2 bg-[#d4af37] rounded-full" />
                </div>
                <p className="text-[11px] text-gray-600 uppercase tracking-widest text-center px-20">
                  Diese Persona besitzt noch keine eigene Domain. Befiehl dem Oracle: <br/>
                  <span className="text-[#d4af37] italic mt-4 block">"Erstelle eine Landingpage für ${activeProfile.name}"</span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Info & Stats Panel */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-[#0a0a0a] border border-white/5 p-8 rounded-[2.5rem]">
            <h4 className="text-[10px] font-bold text-[#d4af37] uppercase tracking-widest mb-6">Status</h4>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-gray-500">Präsenz</span>
                <span className={hasWeb ? "text-green-500" : "text-red-500"}>{hasWeb ? "MANIFESTIERT" : "FEHLT"}</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-gray-500">Letzte Synthese</span>
                <span className="text-white">{hasWeb ? new Date(activeProfile.webPresence!.lastGenerated).toLocaleDateString() : "-"}</span>
              </div>
            </div>
          </div>

          <div className="p-8 bg-[#d4af37]/5 border border-[#d4af37]/10 rounded-[2.5rem]">
            <h4 className="text-[11px] font-bold text-[#d4af37] uppercase tracking-widest mb-4">Oracle Tipp</h4>
            <p className="text-[12px] text-gray-400 leading-relaxed italic">
              "Verknüpfe diese Website in deiner Bio. Nutze psychologische Trigger wie Verknappung, um die Conversion zu maximieren."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WebPresence;
