
import React, { useState, useEffect } from 'react';
import { InfluencerProfile } from '../types';

const Blueprint: React.FC = () => {
  const [profiles, setProfiles] = useState<InfluencerProfile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem('ai_influencer_profiles_v5');
    if (raw) {
      const parsed = JSON.parse(raw);
      setProfiles(parsed);
      const savedActiveId = localStorage.getItem('ai_active_profile_id');
      setActiveId(savedActiveId || (parsed[0]?.id || null));
    }
  }, []);

  const activeProfile = profiles.find(p => p.id === activeId);

  const updateProfile = (updates: Partial<InfluencerProfile>) => {
    if (!activeId) return;
    const newProfiles = profiles.map(p => p.id === activeId ? { ...p, ...updates } : p);
    setProfiles(newProfiles);
    localStorage.setItem('ai_influencer_profiles_v5', JSON.stringify(newProfiles));
  };

  const updateVision = (key: string, value: any) => {
    if (!activeProfile) return;
    updateProfile({
      vision: { ...activeProfile.vision, [key]: value }
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-12 animate-in fade-in duration-700">
      <div className="max-w-6xl mx-auto">
        {/* Dossier Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 border-b border-white/10 pb-12 gap-6 no-print">
          <div className="space-y-2">
            <h2 className="text-6xl font-serif gold-gradient italic tracking-tighter">Strategischer Blueprint</h2>
            <p className="text-[11px] text-gray-500 uppercase tracking-[0.5em] font-bold">Foundation • Soul • Monetization Architecture</p>
          </div>
          <button 
            onClick={handlePrint}
            className="group relative px-10 py-4 bg-transparent border border-[#d4af37]/50 rounded-full overflow-hidden transition-all hover:border-[#d4af37] hover:shadow-[0_0_30px_rgba(212,175,55,0.2)]"
          >
            <div className="absolute inset-0 bg-[#d4af37] translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            <span className="relative z-10 text-[10px] font-bold uppercase tracking-widest text-[#d4af37] group-hover:text-black">Dossier Exportieren (PDF)</span>
          </button>
        </div>

        {activeProfile ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Sidebar: Identity Core (No-Print) */}
            <div className="lg:col-span-4 space-y-8 no-print">
              <div className="bg-[#0a0a0a] border border-white/5 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#d4af37]/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-[#d4af37]/10 transition-all" />
                <div className="text-[10px] text-[#d4af37] uppercase tracking-widest mb-8 font-bold flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-[#d4af37] rounded-full animate-pulse" />
                  Active Identity
                </div>
                <h3 className="text-4xl font-serif italic text-white mb-2">{activeProfile.name}</h3>
                <p className="text-[11px] text-gray-500 uppercase tracking-[0.3em] mb-10">{activeProfile.niche}</p>
                
                <div className="space-y-6 pt-10 border-t border-white/5">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-gray-600 uppercase tracking-widest">Modell (Stufe 1)</span>
                    <span className="text-white font-bold bg-white/5 px-3 py-1 rounded-full border border-white/10">{activeProfile.model}</span>
                  </div>
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-gray-600 uppercase tracking-widest">Typ (Stufe 2)</span>
                    <span className="text-white font-bold bg-white/5 px-3 py-1 rounded-full border border-white/10">{activeProfile.type}</span>
                  </div>
                </div>
              </div>

              <div className="p-10 bg-[#d4af37]/5 border border-[#d4af37]/20 rounded-[3rem] relative">
                <div className="text-4xl absolute top-4 right-8 opacity-10 font-serif">"</div>
                <h4 className="text-[11px] font-bold text-[#d4af37] uppercase tracking-widest mb-6 italic">Architekten-Direktive</h4>
                <p className="text-[13px] text-gray-400 leading-relaxed italic font-light">
                  Die Identität ist der Filter für jeden Inhalt. Wenn ein Asset nicht zur Vision passt, wird es gelöscht. Sei präzise in deiner Planung.
                </p>
              </div>
            </div>

            {/* Main Planning Area (Dossier Layout) */}
            <div className="lg:col-span-8 space-y-20 magazine-shadow bg-[#050505] border border-white/5 p-12 md:p-20 rounded-[4rem] print:m-0 print:p-0 print:border-none print:shadow-none">
              
              <div className="print-only mb-20">
                <h1 className="text-6xl font-serif text-[#d4af37] mb-4">Strategic Blueprint</h1>
                <p className="text-sm uppercase tracking-[0.5em] text-gray-500">Identity Dossier for {activeProfile.name}</p>
              </div>

              {/* Section 01: Backstory */}
              <section className="space-y-8 page-break">
                <div className="flex items-center gap-6">
                  <span className="text-6xl font-serif italic text-[#d4af37] opacity-20">01.</span>
                  <h4 className="text-[12px] font-bold uppercase tracking-[0.5em] text-white">Narratives Fundament (Stufe 4)</h4>
                </div>
                <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-2 focus-within:border-[#d4af37]/30 transition-all">
                  <textarea 
                    value={activeProfile.vision?.backstory || ""}
                    onChange={(e) => updateVision('backstory', e.target.value)}
                    placeholder="Die Geschichte, die Seele, der Antrieb..."
                    className="w-full h-48 bg-transparent p-8 text-xl font-light leading-relaxed text-gray-300 outline-none border-none resize-none custom-scrollbar placeholder:text-white/10"
                  />
                </div>
              </section>

              {/* Section 02: USP & Triggers */}
              <section className="space-y-8">
                <div className="flex items-center gap-6">
                  <span className="text-6xl font-serif italic text-[#d4af37] opacity-20">02.</span>
                  <h4 className="text-[12px] font-bold uppercase tracking-[0.5em] text-white">Differenzierung & Psychologie</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="text-[9px] text-gray-500 uppercase tracking-widest ml-4">USP (Was macht sie einzigartig?)</label>
                    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-1">
                      <textarea 
                        value={activeProfile.vision?.usp || ""}
                        onChange={(e) => updateVision('usp', e.target.value)}
                        placeholder="z.B. Absolute analytische Härte kombiniert mit High-End Fashion."
                        className="w-full h-24 bg-transparent p-6 text-sm font-light text-gray-300 outline-none border-none resize-none"
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[9px] text-gray-500 uppercase tracking-widest ml-4">Psychologische Trigger</label>
                    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-1">
                      <textarea 
                        value={activeProfile.vision?.triggers || ""}
                        onChange={(e) => updateVision('triggers', e.target.value)}
                        placeholder="FOMO, Exklusivität, Sehnsucht..."
                        className="w-full h-24 bg-transparent p-6 text-sm font-light text-gray-300 outline-none border-none resize-none"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 03: Monetization Architecture */}
              <section className="space-y-8 page-break">
                <div className="flex items-center gap-6">
                  <span className="text-6xl font-serif italic text-[#d4af37] opacity-20">03.</span>
                  <h4 className="text-[12px] font-bold uppercase tracking-[0.5em] text-white">Monetäre Architektur (Stufe 1 & 9)</h4>
                </div>
                <div className="space-y-8">
                  <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-1">
                    <input 
                      value={activeProfile.vision?.monetizationGoal || ""}
                      onChange={(e) => updateVision('monetizationGoal', e.target.value)}
                      placeholder="Umsatzziel (z.B. 25k/Monat nach 6 Monaten)"
                      className="w-full bg-transparent p-8 text-2xl font-serif italic text-[#d4af37] outline-none border-none placeholder:text-[#d4af37]/20"
                    />
                  </div>
                  <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-1">
                    <input 
                      value={activeProfile.vision?.pricing || ""}
                      onChange={(e) => updateVision('pricing', e.target.value)}
                      placeholder="Preis-Struktur (z.B. Abo $24.99, Upsell Blueprint $499)"
                      className="w-full bg-transparent p-8 text-lg font-mono text-white/80 outline-none border-none placeholder:text-white/5"
                    />
                  </div>
                </div>
              </section>

              {/* Footer Stamp */}
              <div className="mt-32 pt-16 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6 text-[11px] uppercase tracking-[0.3em] text-gray-700 font-mono italic">
                <span>AI Money Movers // Strategic Protocol v4.0</span>
                <span className="text-[#d4af37]">Classified: Level 10 Clearance</span>
                <span>ID: {activeProfile.id.slice(-8)}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-[60vh] flex flex-col items-center justify-center text-center">
             <div className="w-24 h-[1px] bg-[#d4af37]/30 mb-12 animate-pulse" />
             <h3 className="text-3xl font-serif gold-gradient italic uppercase tracking-[0.4em] mb-6">Manifestierung erwartet</h3>
             <p className="text-[11px] text-gray-500 uppercase tracking-widest max-w-sm leading-relaxed">Wähle oder erstelle eine Persona im Cockpit, um den Blueprint zu laden.</p>
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page { margin: 2cm; size: A4; }
          body { background: white !important; color: black !important; -webkit-print-color-adjust: exact; }
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          .magazine-shadow { box-shadow: none !important; border: 2px solid #f0f0f0 !important; background: white !important; margin: 0 !important; border-radius: 0 !important; }
          .text-[#d4af37], .gold-gradient { color: #d4af37 !important; -webkit-text-fill-color: #d4af37 !important; }
          .bg-white/[0.02], .bg-[#050505], .bg-black/40 { background: white !important; border: 1px solid #eee !important; }
          textarea, input { color: black !important; background: white !important; border: none !important; }
          .text-gray-300, .text-gray-400, .text-gray-500 { color: #333 !important; }
          .border-white/5, .border-white/10 { border-color: #eee !important; }
        }
      `}} />
    </div>
  );
};

export default Blueprint;
