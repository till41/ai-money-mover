
import React, { useState, useEffect, useMemo } from 'react';
import { 
  APP_NAME, 
  BOOK_STRUCTURE,
  INITIAL_PAGE_1_CONTENT, INITIAL_PAGE_2_CONTENT, INITIAL_PAGE_3_CONTENT,
  INITIAL_PAGE_4_CONTENT, INITIAL_PAGE_5_CONTENT, INITIAL_PAGE_6_CONTENT,
  INITIAL_PAGE_7_CONTENT, INITIAL_PAGE_8_CONTENT, INITIAL_PAGE_9_CONTENT,
  INITIAL_PAGE_10_CONTENT, INITIAL_PAGE_11_CONTENT, INITIAL_PAGE_12_CONTENT,
  INITIAL_PAGE_13_CONTENT, INITIAL_PAGE_14_CONTENT, INITIAL_PAGE_15_CONTENT,
  INITIAL_PAGE_16_CONTENT, INITIAL_PAGE_17_CONTENT, INITIAL_PAGE_18_CONTENT,
  INITIAL_PAGE_19_CONTENT, INITIAL_PAGE_20_CONTENT, INITIAL_PAGE_21_CONTENT,
  INITIAL_PAGE_22_CONTENT, INITIAL_PAGE_23_CONTENT, INITIAL_PAGE_24_CONTENT,
  INITIAL_PAGE_25_CONTENT, INITIAL_PAGE_26_CONTENT, INITIAL_PAGE_27_CONTENT,
  INITIAL_PAGE_28_CONTENT
} from './constants';
import { AppTab, UserAccount } from './types';
import BookReader from './components/BookReader';
import Consultant from './components/Consultant';
import Cockpit from './components/Cockpit';
import CoverPage from './components/CoverPage';
import ChatBot from './components/ChatBot';
import Director from './components/Director';
import AuthGate from './components/AuthGate';

const API_BASE = "http://87.106.4.99:3000";

const CONTENT_MAP: Record<number, string> = {
  1: INITIAL_PAGE_1_CONTENT, 2: INITIAL_PAGE_2_CONTENT, 3: INITIAL_PAGE_3_CONTENT,
  4: INITIAL_PAGE_4_CONTENT, 5: INITIAL_PAGE_5_CONTENT, 6: INITIAL_PAGE_6_CONTENT,
  7: INITIAL_PAGE_7_CONTENT, 8: INITIAL_PAGE_8_CONTENT, 9: INITIAL_PAGE_9_CONTENT,
  10: INITIAL_PAGE_10_CONTENT, 11: INITIAL_PAGE_11_CONTENT, 12: INITIAL_PAGE_12_CONTENT,
  13: INITIAL_PAGE_13_CONTENT, 14: INITIAL_PAGE_14_CONTENT, 15: INITIAL_PAGE_15_CONTENT,
  16: INITIAL_PAGE_16_CONTENT, 17: INITIAL_PAGE_17_CONTENT, 18: INITIAL_PAGE_18_CONTENT,
  19: INITIAL_PAGE_19_CONTENT, 20: INITIAL_PAGE_20_CONTENT, 21: INITIAL_PAGE_21_CONTENT,
  22: INITIAL_PAGE_22_CONTENT, 23: INITIAL_PAGE_23_CONTENT, 24: INITIAL_PAGE_24_CONTENT,
  25: INITIAL_PAGE_25_CONTENT, 26: INITIAL_PAGE_26_CONTENT, 27: INITIAL_PAGE_27_CONTENT,
  28: INITIAL_PAGE_28_CONTENT
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.COVER);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [serverStatus, setServerStatus] = useState<'OFFLINE' | 'ONLINE'>('OFFLINE');
  
  const [account, setAccount] = useState<UserAccount>(() => {
    try {
      const saved = localStorage.getItem('ai_money_movers_account');
      return saved ? JSON.parse(saved) : { isActivated: false, subscriptionStatus: 'INACTIVE', autoRenew: false };
    } catch { return { isActivated: false, subscriptionStatus: 'INACTIVE', autoRenew: false }; }
  });

  // Server-Sync beim Start
  useEffect(() => {
    const syncWithServer = async () => {
      if (account.profile?.email) {
        try {
          const res = await fetch(`${API_BASE}/api/user/${account.profile.email}`);
          if (res.ok) {
            const serverAccount = await res.json();
            setAccount(serverAccount);
            localStorage.setItem('ai_money_movers_account', JSON.stringify(serverAccount));
          }
        } catch (e) { console.error("Sync failed", e); }
      }
    };
    syncWithServer();
  }, []);

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch(`${API_BASE}/check-status/ping`);
        setServerStatus(res.ok ? 'ONLINE' : 'OFFLINE');
      } catch { setServerStatus('OFFLINE'); }
    };
    check();
  }, []);

  useEffect(() => {
    const handleTabSwitch = (e: any) => {
      if (e.detail && Object.values(AppTab).includes(e.detail)) {
        setActiveTab(e.detail);
      }
    };
    window.addEventListener('switch-tab', handleTabSwitch);
    return () => window.removeEventListener('switch-tab', handleTabSwitch);
  }, []);

  const pages = useMemo(() => BOOK_STRUCTURE.map(item => ({ 
    ...item, content: CONTENT_MAP[item.id] || "Inhalt wird geladen..." 
  })), []);

  if (activeTab === AppTab.COVER) return <CoverPage onStart={() => setActiveTab(AppTab.READER)} />;
  
  // Wenn nicht aktiviert, zeige das Auth-Portal
  if (!account.isActivated) {
    return (
      <AuthGate 
        onAuthSuccess={(acc) => {
          setAccount(acc);
          localStorage.setItem('ai_money_movers_account', JSON.stringify(acc));
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col overflow-x-hidden">
      <header className="border-b border-white/10 bg-black/95 px-6 py-4 flex items-center justify-between sticky top-0 z-[100] backdrop-blur-md">
        <div className="flex items-center gap-4 cursor-pointer" onClick={() => setActiveTab(AppTab.COVER)}>
          <div className="w-8 h-8 border border-[#d4af37] rounded-full flex items-center justify-center text-[#d4af37] text-[10px] font-bold shadow-[0_0_15px_rgba(212,175,55,0.2)]">AI</div>
          <h1 className="text-sm font-serif gold-gradient tracking-tighter uppercase">{APP_NAME}</h1>
          <div className={`w-2 h-2 rounded-full ${serverStatus === 'ONLINE' ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-red-500 animate-pulse'}`} />
        </div>
        <nav className="flex gap-2 bg-white/5 p-1 rounded-full border border-white/10">
          {[AppTab.READER, AppTab.COCKPIT, AppTab.DIRECTOR, AppTab.CONSULTANT].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-full text-[9px] font-bold uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-[#d4af37] text-black shadow-lg shadow-[#d4af37]/40' : 'text-gray-500 hover:text-white'}`}>
              {tab === AppTab.READER ? 'Codex' : tab === AppTab.CONSULTANT ? 'Oracle' : tab}
            </button>
          ))}
        </nav>
      </header>
      <main className="flex-1 relative">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 left-1/4 w-1/2 h-1/2 bg-[#d4af37]/5 blur-[120px] rounded-full opacity-20" />
        </div>
        {activeTab === AppTab.READER && <BookReader pages={pages} currentPageIndex={currentPageIndex} setCurrentPageIndex={setCurrentPageIndex} />}
        {activeTab === AppTab.CONSULTANT && <Consultant />}
        {activeTab === AppTab.COCKPIT && <Cockpit />}
        {activeTab === AppTab.DIRECTOR && <Director />}
        <ChatBot />
      </main>
    </div>
  );
};

export default App;
