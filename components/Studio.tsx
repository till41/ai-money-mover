
import React, { useState } from 'react';
import { PageContent } from '../types';
import { GoogleGenAI } from '@google/genai';
import { SYSTEM_INSTRUCTION } from '../constants';

interface StudioProps {
  pages: PageContent[];
  currentPageIndex: number;
  onUpdatePage: (index: number, updates: Partial<PageContent>) => void;
  onExport?: () => void;
}

const Studio: React.FC<StudioProps> = ({ pages, currentPageIndex, onUpdatePage, onExport }) => {
  const [isGeneratingText, setIsGeneratingText] = useState(false);
  const [isGeneratingImg, setIsGeneratingImg] = useState(false);

  const page = pages[currentPageIndex];

  const generatePageContent = async (index: number) => {
    setIsGeneratingText(true);
    const targetPage = pages[index];
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `VERFASSE DEN TEXT FÜR SEITE ${targetPage.id}: "${targetPage.title}".
    DIES IST TEIL VON: "${targetPage.chapter}".
    Wortzahl: 700 - 900 Wörter. Nutze sehr viele Absätze. Erwähne Pornworks.com.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION
        }
      });

      if (response.text) {
        onUpdatePage(index, { content: response.text });
      }
    } catch (error: any) {
      console.error("Generierungsfehler:", error);
    }
    setIsGeneratingText(false);
  };

  const internalGenerateImage = async (index: number) => {
    setIsGeneratingImg(true);
    const targetPage = pages[index];
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: `High-end cinematic business visual for "${targetPage.title}". Elegant gold and black theme, professional branding, 8k.` }]
        },
        config: {
          imageConfig: { aspectRatio: "16:9" }
        }
      });

      const data = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data;
      if (data) {
        onUpdatePage(index, { imageUrl: `data:image/png;base64,${data}` });
      }
    } catch (err) {
      console.error("Bildfehler:", err);
    }
    setIsGeneratingImg(false);
  };

  if (!page) return <div className="p-10 text-yellow-500 tracking-widest uppercase text-[10px] animate-pulse">Initialisiere Studio...</div>;

  return (
    <div className="p-4 md:p-12 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-12 border-b border-yellow-900/10 pb-8">
        <div>
          <h2 className="text-4xl font-serif gold-gradient mb-2 tracking-tighter">Asset Studio</h2>
          <p className="text-gray-500 text-[10px] uppercase tracking-[0.4em]">Editor & Content Synthesizer</p>
        </div>
        <div className="flex gap-4">
           <button 
             onClick={onExport}
             className="px-6 py-3 bg-[#d4af37] text-black rounded-full text-[10px] font-bold uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-[#d4af37]/20"
           >
             Buch Exportieren
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        <div className="xl:col-span-3 space-y-6">
          <div className="bg-[#0a0a0a] border border-white/5 p-6 rounded-2xl">
            <label className="text-[9px] uppercase tracking-widest text-gray-500 mb-2 block opacity-50">Titel der Seite</label>
            <input 
              type="text"
              value={page.title}
              onChange={(e) => onUpdatePage(currentPageIndex, { title: e.target.value })}
              className="w-full bg-black border border-white/5 p-4 text-2xl font-serif text-white focus:border-[#d4af37]/40 outline-none rounded-xl transition-all"
            />
          </div>

          <div className="bg-[#0a0a0a] border border-white/5 p-6 rounded-2xl relative magazine-shadow">
            <div className="flex justify-between items-center mb-4">
               <span className="text-[10px] text-[#d4af37] uppercase tracking-[0.3em]">Seite {page.id} // Textkorpus</span>
               <button 
                 onClick={() => generatePageContent(currentPageIndex)} 
                 disabled={isGeneratingText}
                 className={`text-[9px] uppercase tracking-widest font-bold ${isGeneratingText ? 'text-gray-600' : 'text-gray-400 hover:text-[#d4af37]'} transition-colors`}
               >
                 {isGeneratingText ? 'Synthese läuft...' : 'KI-Text generieren'}
               </button>
            </div>
            <textarea
              className="w-full h-[600px] bg-black border border-white/5 p-8 text-gray-300 font-light leading-relaxed focus:border-[#d4af37]/40 outline-none rounded-xl text-lg text-left custom-scrollbar"
              value={page.content}
              onChange={(e) => onUpdatePage(currentPageIndex, { content: e.target.value })}
            />
          </div>
        </div>

        <div className="xl:col-span-1 space-y-6">
           <div className="bg-[#0a0a0a] border border-white/5 p-6 rounded-2xl">
             <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#d4af37] mb-6">Visual Asset</h4>
             {page.imageUrl ? (
               <div className="relative group rounded-xl overflow-hidden border border-white/5">
                 <img src={page.imageUrl} className="w-full aspect-square object-cover" alt="Visual" />
                 <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                   <button onClick={() => onUpdatePage(currentPageIndex, { imageUrl: undefined })} className="text-red-500 text-[10px] font-bold uppercase tracking-widest">Löschen</button>
                 </div>
               </div>
             ) : (
               <div className="w-full aspect-square bg-black border border-white/5 rounded-xl flex flex-col items-center justify-center text-gray-800 text-[9px] uppercase tracking-[0.3em] border-dashed">
                 {isGeneratingImg ? 'Synthese...' : 'Bereit für Bild'}
               </div>
             )}
             <button 
               onClick={() => internalGenerateImage(currentPageIndex)}
               disabled={isGeneratingImg}
               className="w-full mt-6 bg-transparent border border-[#d4af37]/40 text-[#d4af37] py-4 rounded-xl text-[9px] uppercase font-bold tracking-[0.2em] hover:bg-[#d4af37] hover:text-black transition-all"
             >
               {isGeneratingImg ? 'Generiere...' : 'Bild synthetisieren'}
             </button>
           </div>
           
           <div className="p-8 bg-[#d4af37]/5 border border-[#d4af37]/10 rounded-2xl">
              <h5 className="text-[9px] font-bold text-[#d4af37] uppercase tracking-widest mb-4">Elite Modus</h5>
              <p className="text-[11px] text-gray-500 leading-relaxed italic opacity-70">
                Die Bilder werden im Flash-Modus generiert, um die Effizienz zu maximieren. Für 4K-Assets nutzen Sie bitte das Cockpit.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Studio;
