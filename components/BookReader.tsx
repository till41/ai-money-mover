
import React, { useState } from 'react';
import { PageContent } from '../types';
import { APP_NAME } from '../constants';

interface BookReaderProps {
  pages: PageContent[];
  currentPageIndex: number;
  setCurrentPageIndex: (index: number) => void;
  onExport?: () => void;
}

const BookReader: React.FC<BookReaderProps> = ({ pages, currentPageIndex, setCurrentPageIndex, onExport }) => {
  const [showChapterMenu, setShowChapterMenu] = useState(false);
  const page = pages[currentPageIndex];

  if (!page) return (
    <div className="flex items-center justify-center h-screen text-yellow-500 bg-black">
      Initialisiere Bibliothek...
    </div>
  );

  // Group pages by chapter
  const chapters = pages.reduce((acc, p) => {
    if (!acc[p.chapter]) acc[p.chapter] = [];
    acc[p.chapter].push(p);
    return acc;
  }, {} as Record<string, PageContent[]>);

  const goToPage = (index: number) => {
    setCurrentPageIndex(index);
    setShowChapterMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-8 lg:p-12 animate-in fade-in duration-500">
      <div className="max-w-5xl mx-auto">
        
        {/* Navigation & Table of Contents Trigger */}
        <div className="flex justify-between items-center mb-12 border-b border-yellow-900/20 pb-6">
          <button 
            onClick={() => setShowChapterMenu(true)}
            className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#d4af37] hover:text-[#f9e29c] transition-colors flex items-center gap-3"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
            Inhaltsverzeichnis
          </button>
          
          <div className="flex items-center gap-6">
             <span className="text-[10px] font-mono text-gray-500 tracking-widest uppercase">
               Seite {String(page.id).padStart(2, '0')} / {pages.length}
             </span>
             {onExport && (
               <button 
                 onClick={onExport}
                 className="md:hidden text-[#d4af37]"
                 title="Als PDF exportieren"
               >
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
               </button>
             )}
          </div>
        </div>

        {/* Book Content Area */}
        <article className="magazine-shadow bg-[#050505] border border-yellow-900/10 rounded-sm p-8 md:p-16 lg:p-24 min-h-[80vh] flex flex-col">
          <header className="mb-12">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.5em] text-[#d4af37] mb-4 opacity-70">
              {page.chapter}
            </h3>
            <h2 className="text-4xl md:text-6xl font-serif leading-tight gold-gradient tracking-tighter">
              {page.title}
            </h2>
          </header>

          {page.imageUrl && (
            <div className="mb-16 rounded-sm overflow-hidden border border-yellow-900/20">
              <img 
                src={page.imageUrl} 
                alt={page.title} 
                className="w-full h-auto object-cover grayscale-[30%] hover:grayscale-0 transition-all duration-1000"
              />
            </div>
          )}

          <div className="text-xl md:text-2xl font-light leading-relaxed text-gray-300 text-left space-y-8">
            {page.content.split('\n').map((para, i) => para.trim() && (
              <p key={i} className="mb-6">{para}</p>
            ))}
          </div>
          
          <div className="mt-20 pt-12 border-t border-yellow-900/10 flex justify-between items-center text-[10px] uppercase tracking-widest text-gray-600 font-mono">
            <span>{APP_NAME} // 2024 Edition</span>
            <span>Ref: {page.id * 732} / ALPHA</span>
          </div>
        </article>

        {/* Bottom Pagination */}
        <div className="mt-12 flex justify-between gap-4">
          <button 
            disabled={currentPageIndex === 0}
            onClick={() => goToPage(currentPageIndex - 1)}
            className="flex-1 py-6 border border-yellow-900/20 rounded-sm text-[10px] font-bold uppercase tracking-[0.3em] transition-all hover:bg-yellow-900/5 disabled:opacity-20 flex items-center justify-center gap-4"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
            Vorherige
          </button>
          <button 
            disabled={currentPageIndex === pages.length - 1}
            onClick={() => goToPage(currentPageIndex + 1)}
            className="flex-1 py-6 bg-yellow-900/10 border border-[#d4af37]/30 rounded-sm text-[10px] font-bold uppercase tracking-[0.3em] text-[#d4af37] transition-all hover:bg-[#d4af37] hover:text-black disabled:opacity-20 flex items-center justify-center gap-4"
          >
            Nächste
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>

      {/* Chapter Selection Overlay */}
      {showChapterMenu && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md p-6 md:p-12 overflow-y-auto animate-in fade-in duration-300">
          <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-16">
              <h2 className="text-3xl font-serif gold-gradient">Inhaltsverzeichnis</h2>
              <button onClick={() => setShowChapterMenu(false)} className="text-gray-400 hover:text-white text-2xl">✕</button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {(Object.entries(chapters) as [string, PageContent[]][]).map(([chapterName, chapterPages]) => (
                <div key={chapterName} className="space-y-6">
                  <h3 className="text-[10px] font-bold text-[#d4af37] uppercase tracking-[0.4em] border-b border-yellow-900/30 pb-2">
                    {chapterName}
                  </h3>
                  <ul className="space-y-4">
                    {chapterPages.map((p) => {
                      const idx = pages.findIndex(pg => pg.id === p.id);
                      return (
                        <li key={p.id}>
                          <button 
                            onClick={() => goToPage(idx)}
                            className={`text-left text-sm md:text-base transition-colors flex items-start gap-4 ${currentPageIndex === idx ? 'text-white font-bold' : 'text-gray-500 hover:text-[#d4af37]'}`}
                          >
                            <span className="font-mono text-[10px] mt-1 opacity-50">{String(p.id).padStart(2, '0')}</span>
                            <span>{p.title}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookReader;
