import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ZoomIn, ZoomOut, Save, Printer, Download, Edit3, Copy, Check, Sparkles, LucideIcon, Quote, FileText, MessageSquare, Wrench, Menu, BookOpen, MoreVertical } from 'lucide-react';
import { AIChatPopup } from './AIChatPopup';

interface HeaderDetailProps {
  theme: 'dark' | 'light';
  title: string;
  icon: LucideIcon;
  onClose: () => void;
  // Options
  showZoom?: boolean;
  zoomLevel?: number;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  
  showSave?: boolean;
  onSave?: () => void;
  
  showPrint?: boolean;
  onPrint?: () => void;
  
  showDownloadPng?: boolean;
  onDownloadPng?: () => void;
  
  showEdit?: boolean;
  isEditing?: boolean;
  onEdit?: () => void;
  
  showCopy?: boolean;
  isCopied?: boolean;
  onCopy?: () => void;
  
  showCopyIsi?: boolean;
  isCopiedIsi?: boolean;
  onCopyIsi?: () => void;

  showCopyPustaka?: boolean;
  isCopiedPustaka?: boolean;
  onCopyPustaka?: () => void;

  showRevisi?: boolean;
  isRevisiOpen?: boolean;
  onRevisiToggle?: () => void;
  
  showExportJson?: boolean;
  onExportJson?: () => void;

  showDaftarIsi?: boolean;
  onDaftarIsi?: () => void;

  showDaftarPustaka?: boolean;
  onDaftarPustaka?: () => void;

  googleDocsLink?: string;
  onOpenGoogleDocs?: () => void;
  
  subtitle?: string;
  middleContent?: React.ReactNode;
  rightContent?: React.ReactNode;
  
  // Context for AI Chat
  documentContext?: string;
}

export const HeaderDetail: React.FC<HeaderDetailProps> = ({
  theme, title, icon: Icon, onClose,
  showZoom, zoomLevel, onZoomIn, onZoomOut,
  showSave, onSave,
  showPrint, onPrint,
  showDownloadPng, onDownloadPng,
  showEdit, isEditing, onEdit,
  showCopy, isCopied, onCopy,
  showCopyIsi, isCopiedIsi, onCopyIsi,
  showCopyPustaka, isCopiedPustaka, onCopyPustaka,
  showRevisi, isRevisiOpen, onRevisiToggle,
  showExportJson, onExportJson,
  showDaftarIsi, onDaftarIsi,
  showDaftarPustaka, onDaftarPustaka,
  googleDocsLink, onOpenGoogleDocs,
  subtitle,
  middleContent,
  rightContent,
  documentContext
}) => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isMenuOpen]);

  return (
      <header className={`flex-shrink-0 select-none no-export backdrop-blur-md border-b flex items-center justify-between px-4 md:px-8 pt-6 pb-4 md:pt-8 md:pb-6 shadow-[0_2px_10px_rgb(0,0,0,0.02)] relative z-[100] print:hidden ${
        theme === 'dark' ? 'bg-[#1c1c1e]/90 border-white/10' : 'bg-white/90 border-slate-100/80'
      }`}>
        <div className="flex items-center gap-2 md:gap-4 overflow-hidden flex-1">
          <button 
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors flex-shrink-0 ${
              theme === 'dark' 
                ? 'hover:bg-white/10 text-slate-400 hover:text-white' 
                : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'
            }`}
             title="Kembali"
          >
            <ArrowLeft size={20} />
          </button>
          
          <div className="flex w-7 h-7 md:w-10 md:h-10 items-center justify-center flex-shrink-0">
             <img src="/gambar/logo-icon.png" alt="Logo" className="w-full h-full object-contain drop-shadow-sm" />
          </div>
          <div className="min-w-0 flex-1 pr-4 flex flex-col justify-center">
             <div className="overflow-x-auto hide-scrollbar whitespace-nowrap">
                 <h2 className={`font-semibold text-sm md:text-lg tracking-tight ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>{title}</h2>
             </div>
             {subtitle && (
                 <p className="text-[10px] text-slate-500 uppercase tracking-widest block mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis">
                   {subtitle}
                 </p>
             )}
          </div>
        </div>

        {middleContent && (
             <div className="hidden md:flex flex-1 mx-2 md:mx-6 overflow-hidden items-center justify-center">
                 {middleContent}
             </div>
        )}
        
        <div className="flex items-center gap-2 md:gap-3 flex-wrap justify-end flex-shrink-0 ml-auto">
          <div className="hidden md:flex items-center gap-2 md:gap-3 flex-wrap justify-end flex-shrink-0">
          {showZoom && (
              <div className={`hidden md:flex items-center gap-1 px-1 mr-0 md:mr-2 rounded-lg border ${
                theme === 'dark' ? 'bg-[#2c2c2e]/80 border-white/5 text-slate-300' : 'bg-slate-100/80 border-slate-100/80 text-slate-700'
              }`}>
                 <button onClick={onZoomOut} className={`p-1.5 rounded-md hover:bg-[#FCFCFC]0/20`} title="Perkecil">
                    <ZoomOut size={16} />
                 </button>
                 <span className="text-xs font-semibold w-10 text-center">{zoomLevel}%</span>
                 <button onClick={onZoomIn} className={`p-1.5 rounded-md hover:bg-[#FCFCFC]0/20`} title="Perbesar">
                    <ZoomIn size={16} />
                 </button>
              </div>
          )}

          {showSave && (
               <button
                 onClick={onSave}
                 className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                   theme === 'dark' 
                     ? 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-[0_8px_30px_rgb(0,0,0,0.04)] shadow-emerald-500/20' 
                     : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-[0_8px_30px_rgb(0,0,0,0.04)] shadow-emerald-200'
                 }`}
                 title="Simpan"
               >
                 <Save size={16} /> 
               </button>
          )}

          {(showPrint || showEdit) && !isEditing && (
             <>
               {showPrint && (
                   <button
                     onClick={onPrint}
                     className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                        theme === 'dark' 
                          ? 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white' 
                          : 'bg-white border border-slate-100/80 text-slate-600 hover:bg-[#FCFCFC]'
                     }`}
                     title="Cetak Dokumen"
                   >
                     <Printer size={16} /> 
                   </button>
               )}

               {showDaftarIsi && (
                   <button
                     onClick={onDaftarIsi}
                     className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                        theme === 'dark' 
                          ? 'bg-[#E11D48]/10 text-[#E11D48] border border-[#E11D48]/30 hover:bg-[#E11D48]/20' 
                          : 'bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100'
                     }`}
                     title="Lihat Daftar Isi"
                   >
                     <Menu size={16} /> <span className="hidden md:inline">Daftar Isi</span>
                   </button>
               )}

               {showDaftarPustaka && (
                   <button
                     onClick={onDaftarPustaka}
                     className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                        theme === 'dark' 
                          ? 'bg-[#8B5CF6]/10 text-[#8B5CF6] border border-[#8B5CF6]/30 hover:bg-[#8B5CF6]/20' 
                          : 'bg-violet-50 border border-violet-200 text-violet-600 hover:bg-violet-100'
                     }`}
                     title="Lihat Daftar Pustaka"
                   >
                     <BookOpen size={16} /> <span className="hidden md:inline">Daftar Pustaka</span>
                   </button>
               )}
               
               {showDownloadPng && (
                   <button
                     onClick={onDownloadPng}
                     className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                        theme === 'dark' 
                          ? 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white' 
                          : 'bg-white border border-slate-100/80 text-slate-600 hover:bg-[#FCFCFC]'
                     }`}
                     title="Download PNG"
                   >
                     <Download size={16} />
                   </button>
               )}

               {showEdit && (
                   <button
                     onClick={onEdit}
                     className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                        theme === 'dark' 
                          ? 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white' 
                          : 'bg-white border border-slate-100/80 text-slate-600 hover:bg-[#FCFCFC]'
                     }`}
                     title="Edit Teks"
                   >
                     <Edit3 size={16} /> 
                   </button>
               )}
             </>
          )}

          {showCopy && (
              <button 
                onClick={onCopy}
                className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                    isCopied 
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' 
                      : (theme === 'dark' ? 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white' : 'bg-white border border-slate-100/80 text-slate-600 hover:bg-[#FCFCFC]')
                }`}
                title="Salin Semua"
              >
                {isCopied ? <Check size={16} /> : <Copy size={16} />}
              </button>
          )}

          {showCopyIsi && (
              <button 
                onClick={onCopyIsi}
                className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                    isCopiedIsi 
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' 
                      : (theme === 'dark' ? 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white' : 'bg-white border border-slate-100/80 text-slate-600 hover:bg-[#FCFCFC]')
                }`}
                title="Salin Isi Dokumen"
              >
                {isCopiedIsi ? <Check size={16} /> : <FileText size={16} />}
              </button>
          )}

          {showCopyPustaka && (
              <button 
                onClick={onCopyPustaka}
                className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                    isCopiedPustaka 
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' 
                      : (theme === 'dark' ? 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white' : 'bg-white border border-slate-100/80 text-slate-600 hover:bg-[#FCFCFC]')
                }`}
                title="Salin Daftar Pustaka"
              >
                {isCopiedPustaka ? <Check size={16} /> : <Quote size={16} />}
              </button>
          )}

          {documentContext && (
             <>
               <div className={`h-8 w-px mx-0.5 hidden md:block ${theme === 'dark' ? 'bg-white/10' : 'bg-slate-200'}`}></div>
               <button
                 onClick={() => setIsChatOpen(!isChatOpen)}
                 className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                     isChatOpen
                       ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/50'
                       : (theme === 'dark' ? 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white' : 'bg-white border border-slate-100/80 text-slate-600 hover:bg-[#FCFCFC]')
                 }`}
                 title="Diskusi Dokumen (AI)"
               >
                 <MessageSquare size={16} />
               </button>
               <AIChatPopup theme={theme} context={documentContext} isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
             </>
          )}
          
          {showRevisi && (
              <>
                  <button
                    onClick={onRevisiToggle}
                    className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                        isRevisiOpen
                          ? 'bg-[#20A6CF]/20 text-[#20A6CF] border border-[#20A6CF]/50'
                          : (theme === 'dark' ? 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white' : 'bg-white border border-slate-100/80 text-slate-600 hover:bg-[#FCFCFC]')
                    }`}
                    title="AI Editor Revisi"
                  >
                    <Wrench size={16} className={isRevisiOpen ? "animate-pulse" : ""} />
                  </button>
              </>
          )}

          {showExportJson && (
              <button
                onClick={onExportJson}
                className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                    theme === 'dark' 
                      ? 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white' 
                      : 'bg-white border border-slate-100/80 text-slate-600 hover:bg-[#FCFCFC]'
                }`}
                title="Download document"
              >
                <Download size={16} />
              </button>
          )}

          {googleDocsLink && (
              <button
                onClick={onOpenGoogleDocs}
                className={`flex items-center justify-center min-w-[36px] w-[36px] h-[36px] p-0 rounded-lg transition-all duration-300 ${
                    theme === 'dark' 
                      ? 'hover:bg-[#2c2c2e]' 
                      : 'hover:bg-slate-100'
                }`}
                title="Google Docs"
              >
                <img src="/gambar/google-docs.png" alt="Google Docs" className="w-5 h-5 object-contain" />
              </button>
          )}
          
          </div>
          
          {rightContent && (
             <div className="flex items-center gap-1 md:gap-2">
                {rightContent}
             </div>
          )}
          
          <div className="md:hidden" ref={menuRef}>
              <button 
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className={`p-2 rounded-xl transition-colors ${
                    theme === 'dark' 
                      ? 'hover:bg-white/10 text-slate-400 hover:text-white' 
                      : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'
                  }`}
              >
                  <MoreVertical size={20} />
              </button>
          </div>
          
        </div>

        {/* Mobile Dropdown Menu */}
        {isMenuOpen && (
            <>
              <div className={`absolute top-[100%] right-4 p-2 mt-2 rounded-2xl shadow-2xl flex flex-col gap-1 md:hidden min-w-[220px] z-[120] animate-in slide-in-from-top-2 duration-300 ${
                  theme === 'dark' ? 'bg-[#2c2c2e] shadow-black/50 border-0 ring-1 ring-white/5' : 'bg-white border border-slate-100/80 shadow-[0_8px_30px_rgb(0,0,0,0.12)]'
              }`}>
                
                {middleContent && (
                    <div className="flex flex-col gap-2 pb-2 mb-1 px-1 border-b border-slate-200 dark:border-white/10">
                        {middleContent}
                    </div>
                )}

                {showZoom && (
                    <div className={`flex items-center justify-between gap-1 px-2 py-1 mb-1 text-slate-700 dark:text-slate-300`}>
                       <button onClick={onZoomOut} className={`p-2 rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}><ZoomOut size={18} /></button>
                       <span className="text-sm font-semibold">{zoomLevel}%</span>
                       <button onClick={onZoomIn} className={`p-2 rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}><ZoomIn size={18} /></button>
                    </div>
                )}
                {showSave && (
                     <button onClick={() => { onSave?.(); setIsMenuOpen(false); }} className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-colors ${theme === 'dark' ? 'text-slate-200 hover:bg-white/5' : 'text-slate-700 hover:bg-slate-50'}`}>
                       <Save size={18} className={theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'} />
                       Simpan
                     </button>
                )}
                {(showPrint || showEdit) && !isEditing && (
                   <>
                     {showPrint && (
                         <button onClick={() => { onPrint?.(); setIsMenuOpen(false); }} className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-colors ${theme === 'dark' ? 'text-slate-200 hover:bg-white/5' : 'text-slate-700 hover:bg-slate-50'}`}>
                           <Printer size={18} className={theme === 'dark' ? 'text-slate-300' : 'text-slate-600'} />
                           Cetak
                         </button>
                     )}
                     {showDaftarIsi && (
                         <button onClick={() => { onDaftarIsi?.(); setIsMenuOpen(false); }} className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-colors ${theme === 'dark' ? 'text-slate-200 hover:bg-[#E11D48]/10' : 'text-slate-700 hover:bg-rose-50'}`}>
                           <Menu size={18} className={theme === 'dark' ? 'text-[#E11D48]' : 'text-rose-600'} />
                           Daftar Isi
                         </button>
                     )}
                     {showDaftarPustaka && (
                         <button onClick={() => { onDaftarPustaka?.(); setIsMenuOpen(false); }} className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-colors ${theme === 'dark' ? 'text-slate-200 hover:bg-[#8B5CF6]/10' : 'text-slate-700 hover:bg-violet-50'}`}>
                           <BookOpen size={18} className={theme === 'dark' ? 'text-[#8B5CF6]' : 'text-violet-600'} />
                           Daftar Pustaka
                         </button>
                     )}
                     {showDownloadPng && (
                         <button onClick={() => { onDownloadPng?.(); setIsMenuOpen(false); }} className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-colors ${theme === 'dark' ? 'text-slate-200 hover:bg-white/5' : 'text-slate-700 hover:bg-slate-50'}`}>
                           <Download size={18} className={theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'} />
                           Download PNG
                         </button>
                     )}
                     {showEdit && (
                         <button onClick={() => { onEdit?.(); setIsMenuOpen(false); }} className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-colors ${theme === 'dark' ? 'text-slate-200 hover:bg-white/5' : 'text-slate-700 hover:bg-slate-50'}`}>
                           <Edit3 size={18} className={theme === 'dark' ? 'text-amber-400' : 'text-amber-600'} />
                           Edit
                         </button>
                     )}
                   </>
                )}
                {showCopy && (
                    <button onClick={() => { onCopy?.(); setIsMenuOpen(false); }} className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-colors ${isCopied ? 'text-emerald-500 bg-emerald-400/10' : (theme === 'dark' ? 'text-slate-200 hover:bg-white/5' : 'text-slate-700 hover:bg-slate-50')}`}>
                      {isCopied ? <Check size={18} className={theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'} /> : <Copy size={18} className={theme === 'dark' ? 'text-slate-300' : 'text-slate-600'} />}
                      Salin Semua
                    </button>
                )}
                {showCopyIsi && (
                    <button onClick={() => { onCopyIsi?.(); setIsMenuOpen(false); }} className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-colors ${isCopiedIsi ? 'text-emerald-500 bg-emerald-400/10' : (theme === 'dark' ? 'text-slate-200 hover:bg-white/5' : 'text-slate-700 hover:bg-slate-50')}`}>
                      {isCopiedIsi ? <Check size={18} className={theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'} /> : <FileText size={18} className={theme === 'dark' ? 'text-slate-300' : 'text-slate-600'} />}
                      Salin Isi
                    </button>
                )}
                {showCopyPustaka && (
                    <button onClick={() => { onCopyPustaka?.(); setIsMenuOpen(false); }} className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-colors ${isCopiedPustaka ? 'text-emerald-500 bg-emerald-400/10' : (theme === 'dark' ? 'text-slate-200 hover:bg-white/5' : 'text-slate-700 hover:bg-slate-50')}`}>
                      {isCopiedPustaka ? <Check size={18} className={theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'} /> : <Quote size={18} className={theme === 'dark' ? 'text-slate-300' : 'text-slate-600'} />}
                      Salin Pustaka
                    </button>
                )}
                {documentContext && (
                     <button onClick={() => { setIsChatOpen(!isChatOpen); setIsMenuOpen(false); }} className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-colors ${isChatOpen ? 'text-indigo-500 bg-indigo-500/10' : (theme === 'dark' ? 'text-slate-200 hover:bg-white/5' : 'text-slate-700 hover:bg-slate-50')}`}>
                       <MessageSquare size={18} className={isChatOpen ? 'text-indigo-500' : (theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600')} />
                       Asisten AI
                     </button>
                )}
                {showRevisi && (
                     <button onClick={() => { onRevisiToggle?.(); setIsMenuOpen(false); }} className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-colors ${isRevisiOpen ? 'text-indigo-500 bg-indigo-500/10' : (theme === 'dark' ? 'text-slate-200 hover:bg-white/5' : 'text-slate-700 hover:bg-slate-50')}`}>
                       <Wrench size={18} className={`${isRevisiOpen ? 'animate-pulse text-indigo-500' : (theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600')}`} />
                       Revisi AI
                     </button>
                )}
                {showExportJson && (
                    <button onClick={() => { onExportJson?.(); setIsMenuOpen(false); }} className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-colors ${theme === 'dark' ? 'text-slate-200 hover:bg-white/5' : 'text-slate-700 hover:bg-slate-50'}`}>
                      <Download size={18} className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} />
                      Unduh Data
                    </button>
                )}
                {googleDocsLink && (
                    <button onClick={() => { onOpenGoogleDocs?.(); setIsMenuOpen(false); }} className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-colors ${theme === 'dark' ? 'text-slate-200 hover:bg-white/5' : 'text-slate-700 hover:bg-slate-50'}`}>
                      <img src="/gambar/google-docs.png" alt="Google Docs" className="w-5 h-5 object-contain" />
                      Google Docs
                    </button>
                )}
              </div>
            </>
        )}

      </header>
  );
};
