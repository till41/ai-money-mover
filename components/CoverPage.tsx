
import React from 'react';
import { APP_NAME, GOLD_LOGO } from '../constants';

interface CoverPageProps {
  onStart: () => void;
}

const CoverPage: React.FC<CoverPageProps> = ({ onStart }) => {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* Kinetischer Hintergrund */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Pulsierende Neural-Glows */}
        <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-[#d4af37]/10 rounded-full blur-[180px] animate-[pulse_10s_ease-in-out_infinite]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] bg-[#d4af37]/10 rounded-full blur-[180px] animate-[pulse_12s_ease-in-out_infinite_alt]" />
        
        {/* Carbon Textur Overlay */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
        
        {/* Subtile Scan-Linien */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(212,175,55,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_2px,3px_100%] pointer-events-none opacity-20" />
      </div>

      <div className="relative z-10 max-w-5xl animate-in fade-in zoom-in duration-1000">
        {/* Logo mit kinetischem Ring (Neural Core) */}
        <div className="relative flex justify-center mb-16 group">
          <div className="absolute inset-0 -m-16 border border-[#d4af37]/20 rounded-full animate-[spin_25s_linear_infinite]" />
          <div className="absolute inset-0 -m-10 border border-[#d4af37]/10 rounded-full animate-[spin_18s_linear_infinite_reverse]" />
          <div className="absolute inset-0 -m-24 border-t border-b border-[#d4af37]/5 rounded-full animate-[spin_50s_linear_infinite]" />
          
          <div className="relative transition-transform duration-1000 group-hover:scale-110 drop-shadow-[0_0_30px_rgba(212,175,55,0.2)]">
            {GOLD_LOGO}
          </div>
        </div>
        
        <div className="space-y-8">
          <h2 className="text-[11px] md:text-[13px] font-bold text-[#d4af37] uppercase tracking-[1.5em] mb-4 opacity-90 drop-shadow-md">
            Präzision • Skalierbarkeit • Absolute Souveränität
          </h2>
          
          <div className="relative inline-block px-4">
            <h1 className="text-6xl md:text-9xl font-serif gold-gradient mb-10 leading-none tracking-tighter drop-shadow-2xl italic">
              {APP_NAME}
            </h1>
            {/* Shimmer Effekt auf dem Text */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_4s_infinite] pointer-events-none" />
          </div>
          
          <div className="flex items-center justify-center gap-8 mb-16">
            <div className="h-[1px] w-32 bg-gradient-to-r from-transparent to-[#d4af37]/50" />
            <div className="text-[10px] font-mono text-[#d4af37] uppercase tracking-[0.6em] font-black">Neurales Protokoll: Alpha Prime Status</div>
            <div className="h-[1px] w-32 bg-gradient-to-l from-transparent to-[#d4af37]/50" />
          </div>
          
          <div className="max-w-3xl mx-auto space-y-4">
            <p className="text-gray-100 text-2xl md:text-4xl font-serif italic tracking-tight leading-tight">
              Die Architektur der Digitalen Souveränität
            </p>
            <p className="text-gray-500 text-lg md:text-xl font-light leading-relaxed max-w-2xl mx-auto">
              Erhebe dich über die Masse – Das <span className="text-[#d4af37] font-medium">unantastbare Fundament</span> zur Erschaffung und Skalierung deines unendlichen Imperiums.
            </p>
          </div>
          
          <div className="flex flex-col items-center gap-8 pt-12">
            <button 
              onClick={onStart}
              className="group relative px-24 py-8 bg-transparent border border-[#d4af37]/50 rounded-full overflow-hidden transition-all hover:border-[#d4af37] hover:shadow-[0_0_50px_rgba(212,175,55,0.4)]"
            >
              {/* Button Scanner Glow */}
              <div className="absolute inset-0 bg-[#d4af37] translate-y-full group-hover:translate-y-0 transition-transform duration-700 ease-out" />
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/30 to-transparent -translate-y-full group-hover:translate-y-0 transition-transform duration-1000 delay-100" />
              
              <span className="relative z-10 text-[13px] font-bold uppercase tracking-[0.6em] text-[#d4af37] group-hover:text-black transition-colors duration-500">
                System Initialisieren
              </span>
            </button>
            
            <div className="text-[9px] text-gray-700 uppercase tracking-[1em] font-mono animate-pulse font-bold">
              Bereit zur Manifestation // Zugriff Gewährt
            </div>
          </div>
        </div>
      </div>

      <footer className="absolute bottom-10 left-0 w-full flex flex-col items-center gap-6 px-10">
         <div className="w-full max-w-7xl h-[1px] bg-gradient-to-r from-transparent via-[#d4af37]/20 to-transparent" />
         <div className="flex justify-between w-full max-w-7xl text-[9px] text-gray-700 uppercase tracking-[0.6em] font-mono">
            <span className="flex items-center gap-2"><div className="w-1 h-1 bg-[#d4af37] rounded-full" /> Elite Logic v4.0</span>
            <span className="text-gray-500">AI Money Movers © MMXXIV</span>
            <span className="text-[#d4af37] font-bold">System Status: Active</span>
         </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes shimmer {
          0% { transform: translateX(-150%); }
          100% { transform: translateX(150%); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.2; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.05); }
        }
      `}} />
    </div>
  );
};

export default CoverPage;
