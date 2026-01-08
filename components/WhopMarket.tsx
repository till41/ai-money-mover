
import React, { useState, useEffect } from 'react';
import { InfluencerProfile } from '../types';

const WhopMarket: React.FC = () => {
  const [activeProfile, setActiveProfile] = useState<InfluencerProfile | null>(null);

  useEffect(() => {
    const update = () => {
      const raw = localStorage.getItem('ai_influencer_profiles_v5');
      if (raw) {
        const parsed = JSON.parse(raw);
        const activeId = localStorage.getItem('ai_active_profile_id');
        setActiveProfile(parsed.find((p: any) => p.id === activeId) || null);
      }
    };
    update();
    window.addEventListener('ai-profile-created', update);
    return () => window.removeEventListener('ai-profile-created', update);
  }, []);

  if (!activeProfile) return (
    <div className="h-[80vh] flex items-center justify-center text-center">
      <p className="text-gray-500 uppercase tracking-widest text-[10px]">Keine Persona aktiv. Initialisiere eine im Cockpit.</p>
    </div>
  );

  const whop = activeProfile.whopSetup;

  return (
    <div className="max-w-7xl mx-auto p-12 animate-in fade-in duration-700">
      <div className="mb-16 border-b border-white/10 pb-12">
        <h2 className="text-5xl font-serif gold-gradient italic mb-2">Whop Architect</h2>
        <p className="text-[10px] text-gray-500 uppercase tracking-[0.4em]">Verkaufsstrategie & Marktplatz-Setup für {activeProfile.name}</p>
      </div>

      {!whop ? (
        <div className="bg-[#0a0a0a] border border-white/5 p-20 rounded-[3rem] text-center space-y-8">
          <div className="w-20 h-20 border border-[#d4af37]/20 rounded-full mx-auto flex items-center justify-center text-[#d4af37] animate-pulse text-2xl">W</div>
          <p className="text-gray-400 font-serif italic text-2xl">"Dein Whop-Store ist noch nicht manifestiert."</p>
          <button 
            onClick={() => window.dispatchEvent(new CustomEvent('switch-tab', { detail: 'CONSULTANT' }))}
            className="px-12 py-5 bg-[#d4af37] text-black font-bold uppercase text-[10px] tracking-widest rounded-full hover:scale-105 transition-all"
          >
            Oracle nach Whop-Plan fragen
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Whop Summary */}
          <div className="lg:col-span-7 space-y-12">
            <div className="bg-[#050505] border border-[#d4af37]/20 p-12 rounded-[3rem] shadow-2xl">
              <h3 className="text-[10px] font-bold text-[#d4af37] uppercase tracking-widest mb-8">Store-Details</h3>
              <div className="space-y-6">
                <div>
                  <label className="text-[9px] text-gray-500 uppercase mb-2 block">Name</label>
                  <p className="text-2xl font-serif text-white">{whop.storeName}</p>
                </div>
                <div>
                  <label className="text-[9px] text-gray-500 uppercase mb-2 block">Tagline</label>
                  <p className="text-lg text-gray-300 italic">"{whop.tagline}"</p>
                </div>
                <div>
                  <label className="text-[9px] text-gray-500 uppercase mb-2 block">Beschreibung</label>
                  <p className="text-sm text-gray-400 leading-relaxed">{whop.description}</p>
                </div>
              </div>
            </div>

            <div className="bg-[#0a0a0a] border border-white/5 p-12 rounded-[3rem]">
              <h3 className="text-[10px] font-bold text-[#d4af37] uppercase tracking-widest mb-8">Banner Vision</h3>
              <p className="text-xs text-gray-500 mb-4 bg-black p-4 rounded-xl border border-white/5 font-mono">{whop.bannerPrompt}</p>
              <p className="text-[10px] text-gray-600 italic">Nutze diesen Prompt im Director, um dein Whop-Banner zu erstellen.</p>
            </div>
          </div>

          {/* Pricing Tiers */}
          <div className="lg:col-span-5 space-y-8">
            <h3 className="text-[10px] font-bold text-white uppercase tracking-widest ml-4">Access Passes</h3>
            {whop.pricingTiers.map((tier, i) => (
              <div key={i} className="bg-[#0a0a0a] border border-white/5 p-8 rounded-3xl hover:border-[#d4af37]/30 transition-all">
                <div className="flex justify-between items-start mb-6">
                  <span className="text-lg font-serif text-[#d4af37]">{tier.name}</span>
                  <span className="text-xl font-mono text-white">{tier.price}</span>
                </div>
                <ul className="space-y-3">
                  {tier.features.map((f, j) => (
                    <li key={j} className="text-[11px] text-gray-500 flex items-center gap-2">
                      <span className="text-[#d4af37]">✓</span> {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default WhopMarket;
