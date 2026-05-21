import React from 'react';
import { X, ArrowLeft } from 'lucide-react';
import { ChatSettings } from '../types';
import { Konfigurasi } from './Konfigurasi';

interface SettingsOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ChatSettings;
  onUpdateSettings: (newSettings: ChatSettings) => void;
  theme: 'dark' | 'light';
}

export const SettingsOverlay: React.FC<SettingsOverlayProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  theme
}) => {
  if (!isOpen) return null;

  return (
    <>
      <div 
        className={`fixed inset-0 z-[60] transition-opacity duration-300 ${
          theme === 'dark' ? 'bg-black/60 backdrop-blur-sm' : 'bg-[#1c1c1e]/20 backdrop-blur-md'
        }`}
        onClick={onClose}
      />
      
      {/* Desktop Popup */}
      <div className={`hidden md:flex fixed inset-0 z-[70] items-center justify-center pointer-events-none`}>
          <div className={`pointer-events-auto w-full max-w-lg max-h-[90vh] flex flex-col rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 ${
            theme === 'dark' ? 'bg-[#1c1c1e] shadow-[0_0_40px_rgba(0,0,0,0.5)]' : 'bg-white border border-slate-100/80'
          }`}>
             <div className="flex items-center justify-between p-4 flex-shrink-0 border-b border-transparent" style={{ borderBottomColor: theme === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.05)' }}>
                <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Konfigurasi</h2>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200/20 transition-colors">
                  <X size={20} className={theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} />
                </button>
             </div>
             <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                <Konfigurasi settings={settings} onUpdateSettings={onUpdateSettings} theme={theme} />
             </div>
          </div>
      </div>

      {/* Mobile Bottom Sheet */}
      <div className={`md:hidden fixed inset-x-0 bottom-0 z-[70] transition-transform duration-300 ease-out transform ${
        isOpen ? 'translate-y-0' : 'translate-y-full'
      }`}>
         <div className={`w-full max-h-[85vh] h-auto flex flex-col rounded-t-3xl overflow-hidden ${
            theme === 'dark' ? 'bg-[#1c1c1e] shadow-[0_-10px_40px_rgba(0,0,0,0.5)]' : 'bg-white border-t border-slate-100/80 shadow-[0_-10px_40px_rgba(0,0,0,0.1)]'
          }`}>
            <div className="w-full flex justify-center py-3 flex-shrink-0 border-b border-transparent" style={{ borderBottomColor: theme === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.05)' }}>
               <div className={`w-12 h-1.5 rounded-full ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
            </div>
            <div className="flex items-center gap-3 p-4 pb-0 flex-shrink-0">
                <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200/20 transition-colors">
                  <ArrowLeft size={20} className={theme === 'dark' ? 'text-slate-400' : 'text-slate-600'} />
                </button>
                <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Konfigurasi</h2>
            </div>
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
               <Konfigurasi settings={settings} onUpdateSettings={onUpdateSettings} theme={theme} />
            </div>
         </div>
      </div>
    </>
  );
};
