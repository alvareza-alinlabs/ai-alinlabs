import React, { useState } from 'react';
import { Lock, X, Key, Info, Eye, EyeOff } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (mode: 'authenticated' | 'demo') => void;
  theme: 'dark' | 'light';
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess, theme }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [showPin, setShowPin] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === '08080228') {
      onSuccess('authenticated');
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[100] flex flex-col items-center justify-end sm:justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
      onClick={onClose}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md flex flex-col overflow-hidden animate-in sm:zoom-in-95 slide-in-from-bottom-full sm:slide-in-from-bottom-0 duration-300
        rounded-t-3xl sm:rounded-[1.25rem] shadow-[0_-10px_40px_rgba(0,0,0,0.1)] sm:shadow-2xl ${
        theme === 'dark' ? 'bg-[#1c1c1e] border-0 sm:shadow-[0_0_40px_rgba(0,0,0,0.5)]' : 'bg-white border sm:border-slate-100/80'
      }`}
      >
        <div className={`flex items-center justify-between p-5 border-b border-transparent`} style={{ borderBottomColor: theme === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.05)' }}>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
              <Lock size={20} />
            </div>
            <div>
              <h2 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Akses Keamanan</h2>
              <p className={`text-[10px] ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Masukkan PIN ID Developer</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
               type="button"
               onClick={() => onSuccess('demo')}
               className={`px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-medium border transition-colors ${
                 theme === 'dark' 
                   ? 'border-white/5 bg-[#2c2c2e]/50 hover:bg-[#2c2c2e] text-slate-300' 
                   : 'border-slate-100/80 bg-slate-50 hover:bg-slate-100 text-slate-700'
               }`}
             >
               Mode Demo
            </button>
            <button onClick={onClose} className={`p-1.5 sm:p-2 rounded-full transition-colors ${theme === 'dark' ? 'hover:bg-[#2c2c2e] text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}>
              <X size={20} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6">
            <label className={`block text-xs justify-between mb-2 flex items-center font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
              <span>PIN ID (8 Digit)</span>
            </label>
            <div className="relative">
              <Key size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`} />
              <input
                type={showPin ? "text" : "password"}
                maxLength={8}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                className={`w-full pl-10 pr-10 py-3 rounded-xl outline-none transition-all ${
                  error 
                    ? 'border-red-500 ring-2 ring-red-500/20' 
                    : theme === 'dark'
                      ? 'bg-[#2c2c2e] border-white/5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
                      : 'bg-[#FCFCFC] border-slate-100/80 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400'
                } border ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}
                placeholder="••••••••"
                autoFocus
              />
              <button 
                type="button"
                onClick={() => setShowPin(!showPin)}
                className={`absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md transition-colors ${theme === 'dark' ? 'text-slate-400 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {error && (
              <p className="text-red-500 text-xs mt-2 flex items-center gap-1 animate-in slide-in-from-top-1">
                <Info size={12} /> PIN ID tidak valid.
              </p>
            )}
          </div>

          <div className="flex gap-3 mt-2">
             <button
               type="submit"
               disabled={pin.length < 8}
               className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2
                ${pin.length === 8 
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] shadow-indigo-500/20' 
                  : theme === 'dark' ? 'bg-[#2c2c2e] text-slate-500 cursor-not-allowed' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
             >
               Buka Akses
             </button>
             <button
               type="button"
               onClick={() => window.open('https://wa.me/6281807000054?text=Halo%2C%20saya%20ingin%20membeli%20layanan%20akses%20AI%20Labolatorium.', '_blank')}
               className={`px-5 py-3 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                 theme === 'dark' 
                   ? 'bg-[#2c2c2e] hover:bg-[#363638] text-white' 
                   : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
               }`}
             >
               Hub. Developer
             </button>
          </div>
        </form>
      </div>
    </div>
  );
};
