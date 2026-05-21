import React, { useState, useRef } from 'react';
import { Sparkles, Send, StopCircle } from 'lucide-react';
import { refineDocument } from '../../services/geminiService';

interface PrompterProps {
  theme: 'dark' | 'light';
  content: string;
  onUpdateContent: (newContent: string) => void;
  show: boolean;
}

export const Prompter: React.FC<PrompterProps> = ({ theme, content, onUpdateContent, show }) => {
  const [refinePrompt, setRefinePrompt] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleRefine = async () => {
    if (isRefining) {
        // Handle Stop
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
            setIsRefining(false);
        }
        return;
    }

    if (!refinePrompt.trim()) return;
    
    setIsRefining(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
        const newText = await refineDocument(content, refinePrompt, controller.signal);
        
        if (!controller.signal.aborted) {
            onUpdateContent(newText);
            setRefinePrompt('');
        }
    } catch (e: any) {
        if (controller.signal.aborted || e.message === "Aborted") {
            console.log("Refine cancelled");
        } else {
            console.error("Refine error:", e);
            alert("Gagal memperbaiki dokumen. Silakan coba lagi.");
        }
    } finally {
        if (abortControllerRef.current === controller) {
            setIsRefining(false);
            abortControllerRef.current = null;
        }
    }
  };

  if (!show) return null;

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-300">
      <div className="flex-1 relative group p-1 mb-2">
          <div className={`absolute inset-1 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-500 pointer-events-none ${
              isRefining ? 'bg-gradient-to-r from-indigo-400 to-indigo-600' : 'bg-gradient-to-r from-indigo-400 to-indigo-600'
          }`}></div>
          <textarea
              value={refinePrompt}
              onChange={(e) => setRefinePrompt(e.target.value)}
              onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      const authMode = localStorage.getItem('alinlabs_auth_mode');
                      if (authMode !== 'authenticated') return;
                      handleRefine();
                  }
              }}
              placeholder="Contoh: Perbaiki tata bahasa, buatkan tabel ringkasan..."
              className={`relative w-full h-full min-h-[150px] p-4 rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none ${
                  theme === 'dark' 
                  ? 'bg-[#0f172a] border-white/5 text-white placeholder-slate-500' 
                  : 'bg-[#FCFCFC] border-slate-300 text-slate-900 placeholder-slate-300'
              }`}
              autoFocus
              disabled={isRefining}
          />
      </div>
      
      <div className="relative group w-full" data-auth-restricted="true">
        <button
            onClick={() => {
                const authMode = localStorage.getItem('alinlabs_auth_mode');
                if (authMode !== 'authenticated') return;
                handleRefine();
            }}
            disabled={!isRefining && !refinePrompt.trim()}
            className={`w-full relative px-4 py-3 rounded-xl font-semibold flex justify-center items-center gap-2 transition-all overflow-hidden ${
                isRefining 
                ? 'bg-red-500 hover:bg-red-600 text-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] shadow-red-500/20'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] shadow-indigo-600/20'
            } ${localStorage.getItem('alinlabs_auth_mode') !== 'authenticated' ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
            {isRefining ? <StopCircle size={18} className="animate-pulse" /> : <Send size={18} />}
            <span>{isRefining ? 'Batalkan Proses' : 'Kirim Prompt (Enter)'}</span>
        </button>
      </div>
    </div>
  );
};
