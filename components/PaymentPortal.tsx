
import React, { useState, useEffect } from 'react';
import { PaymentDetails } from '../types';

interface PaymentPortalProps {
  details: PaymentDetails;
  onSuccess: (txId: string) => void;
  onCancel: () => void;
}

const API_BASE = "http://87.106.4.99:3000";

const PaymentPortal: React.FC<PaymentPortalProps> = ({ details, onSuccess, onCancel }) => {
  const [step, setStep] = useState<'METHOD' | 'REDIRECTING' | 'SYNCING'>('METHOD');
  const [syncLogs, setSyncLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  const startRealCheckout = async () => {
    setStep('REDIRECTING');
    try {
      const accountRaw = localStorage.getItem('ai_money_movers_account');
      const account = JSON.parse(accountRaw || '{}');
      const email = account.profile?.email;

      if (!email) {
        alert("Keine E-Mail-Adresse im Profil gefunden.");
        setStep('METHOD');
        return;
      }

      const response = await fetch(`${API_BASE}/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: details.planId,
          email: email,
          price: details.price,
          label: details.label
        })
      });
      
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url; 
      } else {
        throw new Error(data.error || "Keine URL erhalten");
      }
    } catch (err: any) {
      alert("Fehler: " + err.message + "\nStelle sicher, dass Port 3000 offen ist.");
      setStep('METHOD');
    }
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('payment') === 'success') {
      setStep('SYNCING');
      const email = urlParams.get('email');

      const checkStatus = async () => {
        try {
          const res = await fetch(`${API_BASE}/check-status/${encodeURIComponent(email || '')}`);
          if (!res.ok) return false;
          const data = await res.json();
          
          if (data.status === 'ACTIVE') {
            setSyncLogs(prev => [...prev, "Transaktion im Ledger gefunden.", "Aktiviere Studio-Zugang..."]);
            setProgress(100);
            setTimeout(() => {
              window.history.replaceState({}, "", window.location.pathname);
              onSuccess(data.txId);
            }, 2000);
            return true;
          }
        } catch (e) {}
        return false;
      };

      setSyncLogs(["Kontaktiere Backend 87.106.4.99...", "Warte auf Stripe-Bestätigung..."]);
      const interval = setInterval(async () => {
        if (await checkStatus()) clearInterval(interval);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [onSuccess]);

  return (
    <div className="fixed inset-0 z-[1000] bg-black/98 backdrop-blur-3xl flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-[#0a0a0a] border border-[#d4af37]/30 rounded-[3rem] flex flex-col md:flex-row min-h-[600px] overflow-hidden">
        <div className="w-full md:w-80 bg-black/40 p-10 border-r border-white/5 flex flex-col justify-between">
           <div className="space-y-4">
             <h3 className="text-[10px] font-bold text-[#d4af37] uppercase tracking-widest italic">Server: 87.106.4.99</h3>
             <p className="text-3xl font-serif text-white italic">{details.label}</p>
             <p className="text-4xl font-serif gold-gradient">{details.price}€</p>
           </div>
           <div className="text-[9px] text-gray-700 uppercase leading-relaxed font-mono">
             Sichere SSL-Verbindung zum Payment-Gateway aktiv.
           </div>
        </div>

        <div className="flex-1 p-14 flex flex-col justify-center">
          {step === 'METHOD' && (
            <div className="space-y-10 text-center animate-in fade-in zoom-in">
              <h4 className="text-white uppercase tracking-widest text-xs">Bezahlvorgang einleiten</h4>
              <p className="text-gray-500 text-sm italic">Du wirst sicher zu Stripe weitergeleitet.</p>
              <button onClick={startRealCheckout} className="w-full py-6 bg-[#d4af37] text-black font-bold uppercase rounded-xl tracking-[0.3em] text-[11px] hover:scale-105 transition-all">Sicher Bezahlen</button>
              <button onClick={onCancel} className="text-gray-600 text-[9px] uppercase tracking-widest hover:text-white transition-colors">Abbrechen</button>
            </div>
          )}
          {step === 'REDIRECTING' && (
            <div className="text-center space-y-6">
              <div className="w-12 h-12 border-2 border-[#d4af37] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-[#d4af37] text-xs uppercase tracking-widest">Verbindung zu Stripe...</p>
            </div>
          )}
          {step === 'SYNCING' && (
            <div className="space-y-8 animate-in fade-in">
              <h4 className="text-2xl font-serif text-white italic text-center">Zahlungs-Abgleich</h4>
              <div className="bg-black p-6 rounded-2xl h-40 font-mono text-[10px] text-green-500 overflow-y-auto border border-white/5">
                {syncLogs.map((l, i) => <p key={i}>{"> "} {l}</p>)}
                <p className="animate-pulse">{">"} Warte auf 87.106.4.99...</p>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-[#d4af37] transition-all duration-1000" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentPortal;
