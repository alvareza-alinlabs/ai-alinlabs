import React from 'react';
import { Menu, SlidersHorizontal, SquareTerminal } from 'lucide-react';

interface ChatHeaderProps {
  setIsSidebarOpen: (open: boolean) => void;
  isChatEmpty?: boolean;
  onOpenSettings?: () => void;
  onOpenNotes?: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({ setIsSidebarOpen, isChatEmpty, onOpenSettings, onOpenNotes }) => {
  return (
    <div className="p-4 flex items-center justify-between backdrop-blur-sm bg-opacity-80 z-20 sticky top-0 relative">
      <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 text-slate-500 md:hidden z-10 mr-1">
        <Menu size={24} />
      </button>

      {!isChatEmpty && (
         <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">
            <img src="/gambar/logo-icon.png" alt="Logo" className="w-6 h-6 object-contain" />
            <span className="font-semibold text-lg dark:text-white mt-0.5">Alin Labs</span>
         </div>
      )}
      
      <div className="flex items-center gap-1 -mr-2 ml-auto z-10">
        <button onClick={onOpenNotes} className="p-2 text-slate-500 hover:text-indigo-500 transition-colors" title="Prompt">
            <SquareTerminal size={22} className="stroke-[1.5px]" />
        </button>
        <button onClick={onOpenSettings} className="p-2 text-slate-500 hover:text-indigo-500 transition-colors" title="Konfigurasi">
          <SlidersHorizontal size={22} />
        </button>
      </div>
    </div>
  );
};
