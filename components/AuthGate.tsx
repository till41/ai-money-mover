
import React, { useState, useMemo } from 'react';
import { UserAccount } from '../types';

const API_BASE = "http://87.106.4.99:3000";
const MASTER_KEYS = ["SOUVERÄN", "SOUVERAEN"];

interface AuthGateProps {
  onAuthSuccess: (account: UserAccount) => void;
}

const AuthGate: React.FC<AuthGateProps> = ({ onAuthSuccess }) => {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER' | 'ENTRY' | 'FORGOT' | 'RESET_NEW'>('ENTRY');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  // Prüfen, ob der Master-Key in irgendeinem Feld vorhanden ist (für Registrierung)
  const isMasterDetected = useMemo(() => {
    const fields = [
      formData.firstName.toUpperCase(),
      formData.lastName.toUpperCase(),
      formData.email.toUpperCase()
    ];
    return MASTER_KEYS.some(key => fields.some(field => field.includes(key)));
  }, [formData]);

  // Prüfen, ob der User "admin" eintippt
  const isAdminInput = useMemo(() => {
    return email.toLowerCase().trim() === 'admin';
  }, [email]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.toLowerCase().trim();
    const cleanPassword = password.trim().toLowerCase(); // Passwort auch normalisieren

    if (!cleanEmail || !cleanPassword) {
      alert("Bitte E-Mail und Passwort eingeben.");
      return;
    }

    // Hardcoded Admin Login (Souverän oder Souveraen)
    if (cleanEmail === 'admin' && (cleanPassword === 'souverän' || cleanPassword === 'souveraen')) {
      const adminAccount: UserAccount = {
        isActivated: true,
        activationDate: Date.now(),
        subscriptionStatus: 'ACTIVE',
        subscriptionExpiry: -1,
        autoRenew: true,
        password: password.trim(), // Original-Passwort speichern
        profile: {
          firstName: 'System',
          lastName: 'Administrator',
          email: 'admin'
        }
      };
      onAuthSuccess(adminAccount);
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password: password.trim() })
      });

      const data = await response.json();
      if (response.ok) {
        onAuthSuccess(data);
      } else {
        alert(data.error || "Zugangsdaten ungültig.");
      }
    } catch (err) {
      alert("Server-Verbindung fehlgeschlagen. Bitte stelle sicher, dass du die App über http:// (ohne s) aufrufst.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.firstName.trim()) { alert("Bitte Vornamen eingeben."); return; }
    if (!formData.lastName.trim()) { alert("Bitte Nachnamen eingeben."); return; }
    if (!formData.email.trim()) { alert("Bitte E-Mail eingeben."); return; }
    if (!password) { alert("Bitte ein Passwort erstellen."); return; }
    
    if (password.length < 6) { 
      alert("Das Passwort muss aus Sicherheitsgründen mindestens 6 Zeichen lang sein."); 
      return; 
    }
    
    if (password !== confirmPassword) {
      alert("Die Passwörter stimmen nicht überein.");
      return;
    }
    
    setIsLoading(true);

    const newAccount: UserAccount = {
      isActivated: true,
      activationDate: Date.now(),
      subscriptionStatus: isMasterDetected ? 'ACTIVE' : 'INACTIVE',
      subscriptionExpiry: isMasterDetected ? -1 : 0,
      autoRenew: true,
      password: password,
      profile: {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.toLowerCase().trim()
      }
    };

    try {
      const response = await fetch(`${API_BASE}/api/register-user`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(newAccount)
      });
      
      const data = await response.json();
      if (response.ok) {
        onAuthSuccess(newAccount);
      } else {
        alert(data.error || "Registrierung fehlgeschlagen.");
      }
    } catch (err) {
      alert("Verbindung zum Server (87.106.4.99:3000) fehlgeschlagen.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/user-exists/${resetEmail.toLowerCase().trim()}`);
      const data = await res.json();
      if (data.exists) {
        setMode('RESET_NEW');
      } else {
        alert("E-Mail Adresse ist nicht im System registriert.");
      }
    } catch {
      alert("Server-Fehler.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("Passwörter stimmen nicht überein.");
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail.toLowerCase().trim(), newPassword: password })
      });
      if (response.ok) {
        alert("Passwort erfolgreich geändert. Bitte logge dich ein.");
        setMode('LOGIN');
        setPassword('');
        setConfirmPassword('');
      }
    } catch {
      alert("Fehler beim Zurücksetzen.");
    } finally {
      setIsLoading(false);
    }
  };

  if (mode === 'ENTRY') {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[#d4af37]/5 blur-[150px] animate-pulse" />
        <div className="max-w-md w-full space-y-12 text-center relative z-10">
          <div className="w-24 h-24 border border-[#d4af37]/30 rounded-full flex items-center justify-center mx-auto mb-10 shadow-[0_0_40px_rgba(212,175,55,0.1)]">
            <div className="w-12 h-12 border-2 border-[#d4af37] border-t-transparent rounded-full animate-[spin_3s_linear_infinite]" />
          </div>
          <div>
            <h2 className="text-5xl font-serif gold-gradient italic mb-4">Sovereign OS</h2>
            <p className="text-[10px] text-gray-600 uppercase tracking-[0.6em]">Secure Identity Access</p>
          </div>
          <div className="flex flex-col gap-4">
            <button onClick={() => setMode('REGISTER')} className="w-full py-6 bg-[#d4af37] text-black font-bold uppercase rounded-2xl text-[11px] tracking-[0.4em] hover:scale-105 transition-all shadow-xl shadow-[#d4af37]/20">Konto erstellen</button>
            <button onClick={() => setMode('LOGIN')} className="w-full py-6 bg-white/5 border border-white/10 text-white font-bold uppercase rounded-2xl text-[11px] tracking-[0.4em] hover:bg-white/10 transition-all">Einloggen</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 relative overflow-hidden">
      <div className="max-w-xl w-full bg-[#0a0a0a] border border-[#d4af37]/30 p-12 rounded-[3.5rem] relative z-10 shadow-2xl">
        <button onClick={() => setMode('ENTRY')} className="text-[10px] text-gray-600 hover:text-white mb-8 flex items-center gap-2 uppercase tracking-widest">
           ← Zurück
        </button>

        {mode === 'LOGIN' && (
          <form onSubmit={handleLogin} className="space-y-8">
            <div className="flex justify-between items-end">
              <h2 className="text-3xl font-serif gold-gradient italic">Login</h2>
              {isAdminInput && (
                <span className="text-[9px] text-[#d4af37] font-bold uppercase tracking-widest animate-pulse">[ ADMIN DETECTED ]</span>
              )}
            </div>
            <div className="space-y-4">
              <input 
                type="text" 
                placeholder="E-Mail oder Kennung" 
                required 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                className={`w-full bg-black border p-5 rounded-2xl text-white outline-none transition-all ${isAdminInput ? 'border-[#d4af37] shadow-[0_0_15px_rgba(212,175,55,0.2)]' : 'border-white/10 focus:border-[#d4af37]/60'}`} 
              />
              <input 
                type="password" 
                placeholder="Passwort" 
                required 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                className="w-full bg-black border border-white/10 p-5 rounded-2xl text-white outline-none focus:border-[#d4af37]/60" 
              />
            </div>
            <div className="flex justify-between items-center">
              <button type="button" onClick={() => setMode('FORGOT')} className="text-[10px] text-gray-600 hover:text-[#d4af37] uppercase tracking-widest">Passwort vergessen?</button>
            </div>
            <button type="submit" disabled={isLoading} className="w-full py-6 bg-[#d4af37] text-black font-bold uppercase rounded-2xl tracking-widest hover:scale-[1.02] active:scale-95 transition-all">
              {isLoading ? 'Prüfe...' : 'Identität bestätigen'}
            </button>
          </form>
        )}

        {mode === 'REGISTER' && (
          <form onSubmit={handleRegister} className="space-y-6">
            <h2 className="text-3xl font-serif gold-gradient italic">Registrierung</h2>
            {isMasterDetected && (
              <div className="text-[9px] text-[#d4af37] uppercase tracking-[0.3em] font-bold text-center animate-pulse mb-2">
                [ SOUVERÄN-PROTOKOLL ERKANNT - VOLLZUGRIFF ]
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <input placeholder="Vorname" required value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="w-full bg-black border border-white/10 p-4 rounded-xl text-white outline-none focus:border-[#d4af37]/40" />
              <input placeholder="Nachname" required value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="w-full bg-black border border-white/10 p-4 rounded-xl text-white outline-none focus:border-[#d4af37]/40" />
            </div>
            <input type="email" placeholder="Email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-black border border-white/10 p-4 rounded-xl text-white outline-none focus:border-[#d4af37]/40" />
            <div className="grid grid-cols-2 gap-4">
              <input type="password" placeholder="Passwort" required value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-black border border-white/10 p-4 rounded-xl text-white outline-none focus:border-[#d4af37]/40" />
              <input type="password" placeholder="Bestätigen" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full bg-black border border-white/10 p-4 rounded-xl text-white outline-none focus:border-[#d4af37]/40" />
            </div>
            <button 
              type="submit" 
              disabled={isLoading} 
              className={`w-full py-6 font-bold uppercase rounded-2xl tracking-widest transition-all duration-500 ${
                isMasterDetected 
                ? 'bg-[#d4af37] text-black shadow-[0_0_30px_rgba(212,175,55,0.6)] scale-[1.02]' 
                : 'bg-[#d4af37] text-black shadow-xl shadow-[#d4af37]/10'
              }`}
            >
              {isLoading ? 'Synchronisiere...' : 'Initialisieren'}
            </button>
          </form>
        )}

        {mode === 'FORGOT' && (
          <form onSubmit={handleForgotRequest} className="space-y-8">
            <h2 className="text-3xl font-serif gold-gradient italic">Reset anfordern</h2>
            <p className="text-gray-500 text-xs leading-relaxed">Gib deine E-Mail Adresse ein. Wir prüfen deinen Account im Sovereign-Netzwerk.</p>
            <input type="email" placeholder="E-Mail Adresse" required value={resetEmail} onChange={e => setResetEmail(e.target.value)} className="w-full bg-black border border-white/10 p-5 rounded-2xl text-white outline-none focus:border-[#d4af37]/60" />
            <button type="submit" disabled={isLoading} className="w-full py-6 bg-[#d4af37] text-black font-bold uppercase rounded-2xl tracking-widest">
              {isLoading ? 'Prüfe...' : 'Account suchen'}
            </button>
          </form>
        )}

        {mode === 'RESET_NEW' && (
          <form onSubmit={handleResetPassword} className="space-y-8">
            <h2 className="text-3xl font-serif gold-gradient italic">Neues Passwort</h2>
            <div className="space-y-4">
              <input type="password" placeholder="Neues Passwort" required value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-black border border-white/10 p-5 rounded-2xl text-white outline-none focus:border-[#d4af37]/60" />
              <input type="password" placeholder="Bestätigen" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full bg-black border border-white/10 p-5 rounded-2xl text-white outline-none focus:border-[#d4af37]/60" />
            </div>
            <button type="submit" disabled={isLoading} className="w-full py-6 bg-[#d4af37] text-black font-bold uppercase rounded-2xl tracking-widest">
              {isLoading ? 'Speichere...' : 'Passwort aktualisieren'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthGate;
