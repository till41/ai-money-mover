
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { InfluencerProfile, GalleryItem } from '../types';

const DB_NAME = 'AI_MONEY_MOVERS_STUDIO_V11';
const STORE_NAME = 'media_blobs';

const getDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const saveBlob = async (id: string, blob: Blob): Promise<void> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

const getBlob = async (id: string): Promise<Blob | null> => {
  const db = await getDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => resolve(null);
  });
};

function createWavBlob(pcmBase64: string, sampleRate: number = 24000): Blob {
  const binaryString = atob(pcmBase64);
  const pcmData = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) pcmData[i] = binaryString.charCodeAt(i);
  const wavHeader = new ArrayBuffer(44);
  const view = new DataView(wavHeader);
  view.setUint32(0, 0x52494646, false); // "RIFF"
  view.setUint32(4, 36 + pcmData.length, true);
  view.setUint32(8, 0x57415645, false); // "WAVE"
  view.setUint32(12, 0x666d7420, false); // "fmt "
  view.setUint32(16, 16, true); 
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); 
  view.setUint16(32, 2, true); 
  view.setUint16(34, 16, true); 
  view.setUint32(36, 0x64617461, false); // "data"
  view.setUint32(40, pcmData.length, true);
  return new Blob([wavHeader, pcmData], { type: 'audio/wav' });
}

function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
  return bytes;
}

const KineticPlayer: React.FC<{ imageUrl: string, audioUrl: string }> = ({ imageUrl, audioUrl }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [blink, setBlink] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        setBlink(true);
        setTimeout(() => setBlink(false), 150);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-black rounded-[2rem] shadow-2xl">
      <img 
        src={imageUrl} 
        className={`w-full h-full object-cover transition-all duration-[8s] ease-in-out ${
          isPlaying ? 'scale-[1.15] translate-y-[-2%] brightness-110 animate-[breathing_4s_ease-in-out_infinite]' : 'scale-100'
        }`} 
      />
      <div className={`absolute inset-0 bg-black/40 transition-opacity duration-150 pointer-events-none ${blink ? 'opacity-100' : 'opacity-0'}`} 
           style={{ clipPath: 'inset(20% 0 50% 0)' }} />
      <div className={`absolute inset-0 bg-white/5 mix-blend-overlay transition-opacity duration-300 pointer-events-none ${isPlaying ? 'opacity-100 animate-pulse' : 'opacity-0'}`}
           style={{ clipPath: 'circle(15% at 50% 65%)', filter: 'blur(10px)' }} />
      {isPlaying && (
        <div className="absolute bottom-16 left-0 right-0 flex justify-center items-end gap-[2px] h-8 px-20">
           {[...Array(24)].map((_, i) => (
             <div key={i} className="w-[2px] bg-[#d4af37] rounded-full animate-[bounce_0.6s_infinite]" style={{ animationDelay: `${i * 0.03}s`, height: `${20 + Math.random() * 80}%`, opacity: 0.6 + Math.random() * 0.4 }} />
           ))}
        </div>
      )}
      <button onClick={() => { if (audioRef.current) { if (isPlaying) audioRef.current.pause(); else audioRef.current.play(); setIsPlaying(!isPlaying); } }} className="absolute inset-0 flex items-center justify-center group z-20">
        <div className={`w-20 h-20 rounded-full bg-black/40 backdrop-blur-md border border-[#d4af37]/30 flex items-center justify-center transition-all group-hover:scale-110 group-hover:border-[#d4af37] ${isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'}`}>
          {isPlaying ? <svg className="w-8 h-8 text-[#d4af37]" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg> : <svg className="w-8 h-8 text-[#d4af37] ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>}
        </div>
      </button>
      <audio ref={audioRef} src={audioUrl} onEnded={() => setIsPlaying(false)} className="hidden" />
      <style dangerouslySetInnerHTML={{ __html: `@keyframes breathing { 0%, 100% { transform: scale(1.15) translateY(-2%); } 50% { transform: scale(1.18) translateY(-3%); } }` }} />
    </div>
  );
};

const Cockpit: React.FC = () => {
  const [profiles, setProfiles] = useState<InfluencerProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'ASSETS' | 'DETAILS' | 'SYSTEM'>('ASSETS');
  const [mediaUrls, setMediaUrls] = useState<Record<string, string>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [assetPrompt, setAssetPrompt] = useState('');
  const [statusMsg, setStatusMsg] = useState<string>('');

  const syncMediaUrls = useCallback(async (profilesList: InfluencerProfile[]) => {
    const allRequiredIds = new Set<string>();
    profilesList.forEach(p => {
      if (p.avatarMediaId) allRequiredIds.add(p.avatarMediaId);
      p.gallery.forEach(g => { 
        if (g.mediaId) allRequiredIds.add(g.mediaId); 
        if (g.audioMediaId) allRequiredIds.add(g.audioMediaId);
      });
    });
    const newUrls: Record<string, string> = {};
    for (const id of allRequiredIds) {
      if (!mediaUrls[id]) {
        const blob = await getBlob(id);
        if (blob) newUrls[id] = URL.createObjectURL(blob);
      }
    }
    setMediaUrls(prev => ({ ...prev, ...newUrls }));
  }, [mediaUrls]);

  const loadData = useCallback(() => {
    const raw = localStorage.getItem('ai_influencer_profiles_v5');
    if (raw) {
      const parsed = JSON.parse(raw);
      setProfiles(parsed);
      const savedActiveId = localStorage.getItem('ai_active_profile_id');
      setActiveProfileId(savedActiveId && parsed.some((p:any) => p.id === savedActiveId) ? savedActiveId : (parsed[0]?.id || null));
      syncMediaUrls(parsed);
    }
  }, [syncMediaUrls]);

  useEffect(() => {
    getDB().then(() => loadData());
    const handleProfileCreated = () => loadData();
    window.addEventListener('ai-profile-created', handleProfileCreated);
    return () => window.removeEventListener('ai-profile-created', handleProfileCreated);
  }, [loadData]);

  const activeProfile = profiles.find(p => p.id === activeProfileId);

  const saveProfileUpdate = (updates: Partial<InfluencerProfile>) => {
    if (!activeProfileId) return;
    const updated = profiles.map(p => p.id === activeProfileId ? { ...p, ...updates } : p);
    setProfiles(updated);
    localStorage.setItem('ai_influencer_profiles_v5', JSON.stringify(updated));
    loadData();
  };

  const getConsistentVoice = (profileVoice: string) => {
    const v = profileVoice.toLowerCase();
    if (v.includes('puck') || v.includes('männlich') || v.includes('tiefer')) return 'Puck';
    if (v.includes('charon')) return 'Charon';
    if (v.includes('kore') || v.includes('weiblich') || v.includes('sanft')) return 'Kore';
    if (v.includes('zephyr')) return 'Zephyr';
    return 'Fenrir';
  };

  const handleKineticGeneration = async () => {
    if (!activeProfile || isGenerating) return;
    setIsGenerating(true);
    setStatusMsg(`Initialisiere ${activeProfile.name} für Produktion...`);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      setStatusMsg('Synthese Visuals...');
      const imgRes = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: `High-quality portrait: ${activeProfile.appearance}. Studio light.` }] },
        config: { imageConfig: { aspectRatio: "1:1" } }
      });
      const imgData = imgRes.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data;
      setStatusMsg(`Kalibriere Stimme...`);
      const selectedVoice = getConsistentVoice(activeProfile.voice);
      const audioRes = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: assetPrompt || `Hey, ich bin ${activeProfile.name}.` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: selectedVoice } } }
        }
      });
      const audioData = audioRes.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (imgData && audioData) {
        const imgId = `kin_img_${Date.now()}`;
        const audId = `kin_aud_${Date.now()}`;
        await saveBlob(imgId, new Blob([decodeBase64(imgData)], { type: 'image/png' }));
        await saveBlob(audId, createWavBlob(audioData));
        const newItem: GalleryItem = { id: `g_${Date.now()}`, mediaId: imgId, audioMediaId: audId, prompt: assetPrompt, type: 'kinetic' };
        saveProfileUpdate({ gallery: [newItem, ...activeProfile.gallery] });
        setStatusMsg('Kinetik-Produktion abgeschlossen!');
      }
    } catch (e) { setStatusMsg('Fehler in der Synthese.'); } finally { setIsGenerating(false); setTimeout(() => setStatusMsg(''), 2000); setAssetPrompt(""); }
  };

  const handleVeoVideoGeneration = async () => {
    if (!activeProfile || isGenerating) return;
    
    // Check for API Key selection (mandatory for Veo)
    const hasKey = await (window as any).aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await (window as any).aistudio.openSelectKey();
      // Proceed assuming success
    }

    setIsGenerating(true);
    setStatusMsg("Bereite High-End Video Pipeline vor...");

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `A realistic high-quality video of ${activeProfile.name} in a cinematic setting. Appearance: ${activeProfile.appearance}. ${assetPrompt}`;
      
      setStatusMsg("Starte Veo-Synthese (Dauer ca. 2-5 Min)...");
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '1:1' }
      });

      const waitingMessages = [
        "Analysiere Bewegungsvektoren...",
        "Rendere Licht-Schatten-Dynamik...",
        "Synthetisiere neuronale Frames...",
        "Finale Pixel-Korrektur läuft...",
        "Fast fertig..."
      ];
      let msgIdx = 0;

      while (!operation.done) {
        setStatusMsg(waitingMessages[msgIdx % waitingMessages.length]);
        msgIdx++;
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await (ai as any).operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = (operation as any).response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        setStatusMsg("Lade Video in Studio-Vault...");
        const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const videoBlob = await response.blob();
        const videoId = `veo_${Date.now()}`;
        await saveBlob(videoId, videoBlob);
        
        const newItem: GalleryItem = { id: `g_${Date.now()}`, mediaId: videoId, prompt: assetPrompt, type: 'video' };
        saveProfileUpdate({ gallery: [newItem, ...activeProfile.gallery] });
        setStatusMsg("Pro-Video erfolgreich manifestiert!");
      }
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("Requested entity was not found")) {
        setStatusMsg("API-Key Error. Bitte Key erneut auswählen.");
        await (window as any).aistudio.openSelectKey();
      } else {
        setStatusMsg("Video-Fehler: " + err.message);
      }
    } finally {
      setIsGenerating(false);
      setTimeout(() => setStatusMsg(''), 3000);
      setAssetPrompt("");
    }
  };

  const generateAsset = async (type: 'image' | 'audio') => {
    if (!activeProfile || isGenerating) return;
    setIsGenerating(true);
    setStatusMsg(type === 'image' ? 'Erstelle Foto...' : 'Generiere Stimme...');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      if (type === 'image') {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts: [{ text: `Portrait: ${activeProfile.name} as ${activeProfile.appearance}.` }] },
          config: { imageConfig: { aspectRatio: "1:1" } }
        });
        const data = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data;
        if (data) {
          const mediaId = `media_${Date.now()}`;
          await saveBlob(mediaId, new Blob([decodeBase64(data)], { type: 'image/png' }));
          const newItem: GalleryItem = { id: `g_${Date.now()}`, mediaId, prompt: assetPrompt, type: 'image' };
          saveProfileUpdate({ gallery: [newItem, ...activeProfile.gallery] });
        }
      } else if (type === 'audio') {
         const selectedVoice = getConsistentVoice(activeProfile.voice);
         const response = await ai.models.generateContent({
           model: "gemini-2.5-flash-preview-tts",
           contents: [{ parts: [{ text: assetPrompt || `Message from ${activeProfile.name}.` }] }],
           config: {
             responseModalities: [Modality.AUDIO],
             speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: selectedVoice } } }
           }
         });
         const data = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
         if (data) {
           const mediaId = `aud_${Date.now()}`;
           await saveBlob(mediaId, createWavBlob(data));
           const newItem: GalleryItem = { id: `g_${Date.now()}`, mediaId, prompt: assetPrompt, type: 'audio' };
           saveProfileUpdate({ gallery: [newItem, ...activeProfile.gallery] });
         }
      }
    } catch (e) { console.error(e); } finally { setIsGenerating(false); setStatusMsg(''); setAssetPrompt(""); }
  };

  return (
    <div className="flex h-[calc(100vh-80px)] bg-black">
      <aside className="w-80 border-r border-white/5 bg-[#050505] p-6 space-y-4 flex flex-col">
        <h3 className="text-[10px] text-gray-500 uppercase tracking-widest px-2">Studio Vault</h3>
        <div className="flex-1 space-y-2 overflow-y-auto custom-scrollbar">
          {profiles.map(p => (
            <div key={p.id} onClick={() => { setActiveProfileId(p.id); localStorage.setItem('ai_active_profile_id', p.id); }} className={`p-4 rounded-2xl cursor-pointer border transition-all ${activeProfileId === p.id ? 'border-[#d4af37] bg-[#d4af37]/5' : 'border-white/5 hover:bg-white/5'}`}>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full border border-white/10 overflow-hidden bg-black flex-shrink-0">
                  {p.avatarMediaId && mediaUrls[p.avatarMediaId] ? <img src={mediaUrls[p.avatarMediaId]} className="w-full h-full object-cover" /> : null}
                </div>
                <div className="overflow-hidden">
                  <div className="text-sm font-bold text-white truncate">{p.name}</div>
                  <div className="text-[9px] text-gray-500 uppercase truncate">{p.niche}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-12 custom-scrollbar relative">
        {isGenerating && statusMsg && (
          <div className="fixed inset-0 z-[500] bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-center text-center p-8 animate-in fade-in">
             <div className="w-32 h-32 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin mb-10 shadow-[0_0_50px_rgba(212,175,55,0.3)]" />
             <h2 className="text-4xl font-serif gold-gradient italic mb-6 animate-pulse">{statusMsg}</h2>
             <div className="max-w-md bg-white/5 border border-white/10 p-6 rounded-2xl">
               <p className="text-[10px] text-gray-400 uppercase tracking-widest leading-relaxed">Bitte das Tab nicht schließen. Hochqualitative Synthese beansprucht signifikante Rechenleistung.</p>
             </div>
          </div>
        )}

        {activeProfile ? (
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="flex justify-between items-start border-b border-white/10 pb-12">
               <div className="flex gap-8">
                 <div className="w-32 h-32 rounded-[2rem] border-2 border-[#d4af37]/40 overflow-hidden shadow-2xl bg-black">
                    {activeProfile.avatarMediaId && mediaUrls[activeProfile.avatarMediaId] ? <img src={mediaUrls[activeProfile.avatarMediaId]} className="w-full h-full object-cover" /> : null}
                 </div>
                 <div className="space-y-4">
                   <div className="flex items-center gap-4">
                     <h2 className="text-5xl font-serif gold-gradient italic">{activeProfile.name}</h2>
                     <span className="px-3 py-1 rounded-full bg-[#d4af37]/10 text-[#d4af37] text-[10px] font-bold border border-[#d4af37]/20 uppercase tracking-widest">Voice: {getConsistentVoice(activeProfile.voice)}</span>
                   </div>
                   <p className="text-gray-400 text-sm max-w-xl italic leading-relaxed">"{activeProfile.vision.backstory}"</p>
                 </div>
               </div>
               <div className="flex gap-2">
                 <button onClick={() => setActiveView('ASSETS')} className={`px-6 py-3 rounded-full text-[10px] font-bold uppercase transition-all ${activeView === 'ASSETS' ? 'bg-[#d4af37] text-black shadow-lg shadow-[#d4af37]/20' : 'text-gray-500 hover:text-white'}`}>Media</button>
                 <button onClick={() => setActiveView('DETAILS')} className={`px-6 py-3 rounded-full text-[10px] font-bold uppercase transition-all ${activeView === 'DETAILS' ? 'bg-[#d4af37] text-black shadow-lg shadow-[#d4af37]/20' : 'text-gray-500 hover:text-white'}`}>DNA</button>
               </div>
            </div>

            {activeView === 'ASSETS' && (
              <div className="space-y-12 animate-in fade-in">
                <div className="bg-[#0a0a0a] border border-white/5 p-8 rounded-[2.5rem] space-y-6 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#d4af37]/40 to-transparent" />
                  <label className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Produktions-Script</label>
                  <textarea 
                    value={assetPrompt} 
                    onChange={e => setAssetPrompt(e.target.value)}
                    placeholder="Beschreibe die Szene oder den Text..."
                    className="w-full h-32 bg-black border border-white/10 p-6 rounded-2xl text-white outline-none focus:border-[#d4af37]/40 text-sm transition-all shadow-inner"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button onClick={handleKineticGeneration} disabled={isGenerating} className="bg-[#d4af37] text-black py-5 rounded-2xl text-[11px] font-bold uppercase shadow-xl shadow-[#d4af37]/20 hover:scale-[1.02] active:scale-95 transition-all">Sprechenden Avatar (Free)</button>
                    <button onClick={handleVeoVideoGeneration} disabled={isGenerating} className="bg-blue-600 text-white py-5 rounded-2xl text-[11px] font-bold uppercase shadow-xl shadow-blue-500/20 hover:scale-[1.02] active:scale-95 transition-all border border-blue-400/50">Pro Video (Veo/Paid)</button>
                  </div>
                  <div className="flex gap-4">
                    <button onClick={() => generateAsset('image')} disabled={isGenerating} className="flex-1 bg-white/5 border border-white/10 py-4 rounded-2xl text-[10px] font-bold uppercase text-white hover:border-[#d4af37]/40 transition-all">Foto</button>
                    <button onClick={() => generateAsset('audio')} disabled={isGenerating} className="flex-1 bg-white/5 border border-white/10 py-4 rounded-2xl text-[10px] font-bold uppercase text-gray-400 hover:text-white transition-all">Voiceover</button>
                  </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                  {activeProfile.gallery.map(g => (
                    <div key={g.id} className="group relative aspect-square rounded-[2.5rem] overflow-hidden border border-white/5 bg-black shadow-2xl hover:border-[#d4af37]/40 transition-all">
                      {g.type === 'video' ? (
                        <video src={mediaUrls[g.mediaId]} className="w-full h-full object-cover" controls />
                      ) : g.type === 'kinetic' ? (
                        <KineticPlayer imageUrl={mediaUrls[g.mediaId]} audioUrl={mediaUrls[g.audioMediaId || '']} />
                      ) : (
                        <img src={mediaUrls[g.mediaId]} className="w-full h-full object-cover" />
                      )}
                      <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black to-transparent translate-y-full group-hover:translate-y-0 transition-transform">
                         <div className="text-[9px] text-gray-300 uppercase tracking-[0.2em] font-bold truncate">{g.prompt || 'Asset'}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {activeView === 'DETAILS' && (
              <div className="bg-[#0a0a0a] border border-white/5 p-12 rounded-[3rem] animate-in fade-in space-y-12">
                 <h4 className="text-[10px] text-[#d4af37] uppercase tracking-widest font-bold">DNA-Metadaten</h4>
                 <div className="grid grid-cols-2 gap-8 text-sm">
                    <p><span className="text-gray-600 uppercase text-[10px]">Name:</span> <span className="text-white">{activeProfile.name}</span></p>
                    <p><span className="text-gray-600 uppercase text-[10px]">Nische:</span> <span className="text-white">{activeProfile.niche}</span></p>
                 </div>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center opacity-30 italic">
            <p className="uppercase tracking-[0.5em] text-[10px]">Warte auf Initialisierung...</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Cockpit;
