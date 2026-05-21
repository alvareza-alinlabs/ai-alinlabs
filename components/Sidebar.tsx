
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, PanInfo } from 'motion/react';
import {  ChatSession, ChatSettings } from '../types';
import { Konfigurasi } from './Konfigurasi';
import { AboutModal } from './legal/AboutModal';
import { FAQModal } from './legal/FAQModal';
import { PrivacyModal } from './legal/PrivacyModal';
import { TermsModal } from './legal/TermsModal';

import { encodeAlinlabsData, generateFileName, downloadFileAs } from '../lib/utils';
import { 
  Plus, MessageSquare, Trash2, X, ChevronLeft, ChevronRight, Moon, Sun,
  ArrowLeft, FileText, RefreshCcw, History, Download, MoreVertical, FileStack, Database, Edit2, Shield, HelpCircle, FileCheck, Info
} from 'lucide-react';

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  isOpen: boolean;
  onCloseMobile: () => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  isCollapsed: boolean;
  toggleCollapse: () => void;
  onOpenNotes?: () => void;
  onImportData?: (file: File, sessionId?: string) => void;
  onOpenMessageDetail?: (sessionId: string, messageId: string, format: string) => void;
  onShowSkripsiFinal?: (sessionId: string) => void;
  onOpenContext?: (sessionId: string) => void;
  onRenameSession?: (sessionId: string, newTitle: string) => void;
  availablePrompts?: { path: string; content: string; name: string; category: string }[];
  onRequireAuth?: (action: () => void, allowDemo?: boolean) => void;
}

type SidebarView = 'chats';

export const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  isOpen,
  onCloseMobile,
  theme,
  toggleTheme,
  isCollapsed,
  toggleCollapse,
  onOpenNotes,
  onImportData,
  onOpenMessageDetail,
  onShowSkripsiFinal,
  onOpenContext,
  onRenameSession,
  availablePrompts,
  onRequireAuth,
}) => {
  const [openHistorySessionId, setOpenHistorySessionId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [downloadSession, setDownloadSession] = useState<ChatSession | null>(null);
  const [downloadFileName, setDownloadFileName] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };
    if (openMenuId !== null) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openMenuId]);

  const handleExportClick = (session: ChatSession, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenMenuId(null);
    const doExport = () => {
      const defaultName = generateFileName('session', session.title || 'chat', 'alinlabs');
      setDownloadFileName(defaultName);
      setDownloadSession(session);
    };
    if (onRequireAuth) {
      onRequireAuth(doExport);
    } else {
      doExport();
    }
  };

  const handleConfirmDownload = async () => {
    if (!downloadSession) return;
    
    let sessionToExport = { ...downloadSession };

    const sessionData = {
      type: 'session',
      session: sessionToExport
    };
    const encoded = encodeAlinlabsData(sessionData);
    
    let customName = downloadFileName.trim();
    if (!customName) {
      customName = generateFileName('session', downloadSession.title || 'chat', 'alinlabs');
    }

    if (!customName.endsWith('.alinlabs')) {
       customName += '.alinlabs';
    }
    
    await downloadFileAs(customName, encoded);
    
    setDownloadSession(null);
    setDownloadFileName("");
  };

  const handleCancelDownload = () => {
    setDownloadSession(null);
    setDownloadFileName("");
  };

  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalType, setLegalType] = useState<'about' | 'privacy' | 'terms' | 'faq'>('about');

  const openLegal = (type: 'about' | 'privacy' | 'terms' | 'faq') => {
    setLegalType(type);
    setLegalModalOpen(true);
  };


  // --- Media Aggregation Logic Removed ---

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-md z-30 md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <motion.aside 
        className={`fixed md:relative inset-y-0 left-0 backdrop-blur-xl border-r transform transition-all duration-300 z-40 flex flex-col ${
          isOpen ? 'translate-x-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] w-[70vw] max-w-[320px]' : '-translate-x-full md:translate-x-0'
        } ${
          !isOpen && isCollapsed ? 'md:w-20' : 'md:w-80'
        } ${
          theme === 'dark' 
            ? 'bg-[#1c1c1e]/90 md:bg-[#1c1c1e]/50 border-white/5' 
            : 'bg-white border-slate-100/80'
        }`}
      >
        {/* Header */}
        <div className={`px-4 pt-6 flex-shrink-0 mt-4 pb-6 ${(!isOpen && isCollapsed) ? 'md:flex md:flex-col md:items-center' : ''}`}>
          <div className={`flex items-center mb-6 md:mb-8 justify-between relative`}>
             
             {/* Header Title / Back Button */}
                <div className={`flex items-center gap-2 md:gap-3 w-full px-2 ${(!isOpen && isCollapsed) ? 'justify-center overflow-hidden' : 'justify-start pt-1'}`}>
                   <img 
                     src="/gambar/logo-icon.png" 
                     alt="Logo" 
                     className="w-8 h-8 md:w-10 md:h-10 object-contain flex-shrink-0"
                   />
                   {(!isCollapsed || isOpen) && (
                     <div className={`flex flex-col items-start`}>
                       <div className="flex items-center gap-2">
                         <span className={`font-semibold text-lg md:text-xl leading-none pt-1 ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>
                           Alin Labs
                         </span>
                         <button
                            onClick={(e) => { e.stopPropagation(); toggleTheme(); }}
                            className={`p-1 mt-1 rounded-md transition-colors ${
                              theme === 'dark' 
                                ? 'text-slate-300 hover:text-white hover:bg-white/10' 
                                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                            }`}
                            title={theme === 'dark' ? 'Atur Tema (Terang)' : 'Atur Tema (Gelap)'}
                         >
                            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                         </button>
                       </div>
                       <span className={`text-[9px] md:text-[10px] mt-0.5 font-medium tracking-wide text-left ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                         Teknologi Cerdas Indonesia
                       </span>
                     </div>
                   )}
                </div>

             {/* Theme Toggle mapped on Mobile to where X was */}
             <div className="absolute right-0 top-1/2 -translate-y-1/2 md:hidden">
             </div>
          </div>

          <div className="space-y-4">
            {/* New Chat Button */}
            <button
              onClick={() => {
                   if (onRequireAuth) {
                       onRequireAuth(() => {
                           onNewChat();
                           if (window.innerWidth < 768) onCloseMobile();
                       }, false);
                   } else {
                       onNewChat();
                       if (window.innerWidth < 768) onCloseMobile();
                   }
                  }}
                  className={`relative overflow-hidden group border rounded-xl md:rounded-[1.25rem] transition-all duration-300 shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-[0_4px_20px_rgb(0,0,0,0.03)] ${
                    (!isOpen && isCollapsed) ? 'w-10 h-10 md:w-12 md:h-12 p-0 flex items-center justify-center' : 'w-full px-3 py-2.5 md:px-4 md:py-3.5'
                  } ${
                    theme === 'dark' 
                      ? 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-200' 
                      : 'bg-white hover:bg-[#FCFCFC] border-slate-100/80 text-slate-700'
                  }`}
                  title="Sesi Baru"
                >
                  <div className={`flex items-center gap-2 md:gap-3 relative z-10 ${(!isOpen && isCollapsed) ? 'justify-center' : ''}`}>
                    <Plus size={(!isOpen && isCollapsed) ? 18 : 16} className={`transition-transform duration-300 group-hover:rotate-90 md:w-[18px] md:h-[18px] ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`} />
                    {(!isCollapsed || isOpen) && <span className="font-semibold text-xs md:text-sm">Sesi Baru</span>}
                  </div>
            </button>
         </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col overflow-y-auto px-4 pb-4 scrollbar-hide">
          
          {/* === MAIN LIST VIEWS === */}
          <>
            {/* === CHAT LIST VIEW === */}
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              {(!isCollapsed || isOpen) && (
                <div className="px-1 mb-3 text-[10px] font-semibold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    Percakapan
                </div>
              )}
                
                {sessions.length === 0 ? (
                  (!isCollapsed || isOpen) && (
                    <div className="text-center text-slate-500 text-xs py-8 border border-dashed border-white/5 rounded-xl mx-2">
                      Belum ada arsip
                    </div>
                  )
                ) : (
                  sessions.slice().reverse().map((session) => {
                    const isActive = activeSessionId === session.id;
                    const isHistoryOpen = openHistorySessionId === session.id;
                    const modelMessages = session.messages.filter(m => m.role === 'model' && m.id !== 'init');
                    
                    return (
                      <div key={session.id} className="flex flex-col mb-2">
                        <div
                          className={`group relative flex items-center gap-3 rounded-xl cursor-pointer transition-all duration-300 border ${
                            (!isOpen && isCollapsed) ? 'justify-center p-2.5' : 'px-3 py-3'
                          } ${
                            isActive 
                              ? (theme === 'dark' 
                                  ? 'bg-indigo-600/10 border-indigo-500/30 text-white shadow-[0_0_15px_rgba(99,102,241,0.1)]' 
                                  : 'bg-indigo-50 border-indigo-200 text-indigo-900')
                              : (theme === 'dark'
                                  ? 'border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-200'
                                  : 'border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-900')
                          }`}
                          onClick={() => {
                            onSelectSession(session.id);
                            if (window.innerWidth < 768) onCloseMobile();
                          }}
                          title={(!isOpen && isCollapsed) ? session.title : undefined}
                        >
                          
                          <MessageSquare size={16} className={`flex-shrink-0 ${
                            isActive 
                              ? 'text-indigo-500' 
                              : (theme === 'dark' ? 'text-slate-600 group-hover:text-slate-400' : 'text-slate-400 group-hover:text-slate-600')
                          }`} />
                          
                          {(!isCollapsed || isOpen) && (
                            <>
                              {editingSessionId === session.id ? (
                                <div className="flex-1 flex items-center pr-2">
                                   <input 
                                     type="text"
                                     value={editingTitle}
                                     onChange={(e) => setEditingTitle(e.target.value)}
                                     onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                           e.preventDefault();
                                           if (onRenameSession && editingTitle.trim() !== '') {
                                              onRenameSession(session.id, editingTitle.trim());
                                           }
                                           setEditingSessionId(null);
                                        } else if (e.key === 'Escape') {
                                           setEditingSessionId(null);
                                        }
                                     }}
                                     onBlur={() => {
                                        if (onRenameSession && editingTitle.trim() !== '') {
                                           onRenameSession(session.id, editingTitle.trim());
                                        }
                                        setEditingSessionId(null);
                                     }}
                                     autoFocus
                                     className={`w-full text-xs font-medium leading-relaxed bg-transparent border-b outline-none
                                      ${theme === 'dark' ? 'border-indigo-500/50 text-white' : 'border-indigo-300 text-slate-800'}`}
                                   />
                                </div>
                              ) : (
                                <div className="flex-1 truncate text-xs font-medium leading-relaxed">
                                  {session.title || 'Draft Baru'}
                                </div>
                              )}
                              <div className="relative" ref={openMenuId === session.id ? menuRef : null}>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenMenuId(openMenuId === session.id ? null : session.id);
                                  }}
                                  className={`p-1.5 rounded-lg transition-colors ${
                                    theme === 'dark'
                                      ? 'hover:bg-slate-700 hover:text-slate-200 text-slate-400'
                                      : 'hover:bg-slate-200 hover:text-slate-600 text-slate-500'
                                  } ${isActive || openMenuId === session.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                                >
                                  <MoreVertical size={14} />
                                </button>

                                {openMenuId === session.id && (
                                  <div 
                                    className={`absolute right-0 top-full mt-1 z-50 min-w-[160px] rounded-lg shadow-xl border ${
                                      theme === 'dark' 
                                        ? 'bg-[#2c2c2e] border-white/5' 
                                        : 'bg-white border-slate-100/80'
                                    }`}
                                  >
                                    <button
                                      className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors rounded-t-lg ${
                                        theme === 'dark' ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-[#FCFCFC] text-slate-700'
                                      }`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenMenuId(null);
                                        setEditingSessionId(session.id);
                                        setEditingTitle(session.title || 'Draft Baru');
                                      }}
                                    >
                                      <Edit2 size={14} /> Ubah Nama Sesi
                                    </button>

                                    <div className={`w-full h-px ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'}`}></div>

                                    <button
                                      className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors ${
                                        theme === 'dark' ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-[#FCFCFC] text-slate-700'
                                      }`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenMenuId(null);
                                        setOpenHistorySessionId(isHistoryOpen ? null : session.id);
                                      }}
                                    >
                                      <History size={14} /> Riwayat Sesi
                                    </button>
                                    
                                    <label
                                      className={`w-full cursor-pointer px-3 py-2 text-xs flex items-center gap-2 transition-colors ${
                                        theme === 'dark' ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-[#FCFCFC] text-slate-700'
                                      }`}
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <Download size={14} className="transform rotate-180" /> Import Sesi
                                      <input 
                                        type="file" 
                                        accept=".alinlabs" 
                                        className="hidden" 
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          if (file && onImportData) {
                                            if (!isActive) {
                                              onSelectSession(session.id);
                                            }
                                            onImportData(file, session.id);
                                          }
                                          e.target.value = ''; // reset
                                          setOpenMenuId(null);
                                        }} 
                                      />
                                    </label>

                                    <button
                                      className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors ${
                                        theme === 'dark' ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-[#FCFCFC] text-slate-700'
                                      }`}
                                      onClick={(e) => handleExportClick(session, e)}
                                    >
                                      <Download size={14} /> Download Sesi
                                    </button>

                                    <button
                                      className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors ${
                                        theme === 'dark' ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-[#FCFCFC] text-slate-700'
                                      }`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenMenuId(null);
                                        if (onShowSkripsiFinal) {
                                          if (!isActive) {
                                            onSelectSession(session.id);
                                          }
                                          onShowSkripsiFinal(session.id);
                                        }
                                      }}
                                    >
                                      <FileStack size={14} /> Dokument
                                    </button>

                                    <button
                                      className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors ${
                                        theme === 'dark' ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-[#FCFCFC] text-slate-700'
                                      }`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenMenuId(null);
                                        if (onOpenContext) {
                                          if (!isActive) {
                                            onSelectSession(session.id);
                                          }
                                          onOpenContext(session.id);
                                        }
                                      }}
                                    >
                                      <Database size={14} /> Data & Referensi
                                    </button>

                                    <div className={`w-full h-px ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'}`}></div>

                                    <button
                                      className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors rounded-b-lg ${
                                        theme === 'dark' ? 'hover:bg-red-500/20 text-red-400' : 'hover:bg-red-50 text-red-600'
                                      }`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenMenuId(null);
                                        onDeleteSession(session.id, e);
                                      }}
                                    >
                                      <Trash2 size={14} /> Hapus Sesi
                                    </button>
                                  </div>
                                )}
                              </div>
                            </>
                          )}
                        </div>

                        {/* History Dropdown */}
                        {isHistoryOpen && (!isCollapsed || isOpen) && (
                          <div className={`mt-1 ml-6 mr-1 p-2 rounded-lg text-xs space-y-2 border shadow-[0_2px_10px_rgb(0,0,0,0.02)] animate-in fade-in slide-in-from-top-2 duration-300 ${
                            theme === 'dark' 
                              ? 'bg-[#1c1c1e]/50 border-white/5' 
                              : 'bg-[#FCFCFC] border-slate-100/80'
                          }`}>
                            <div className="font-semibold text-[10px] text-slate-500 uppercase tracking-widest px-1">Riwayat Respon AI</div>
                            {modelMessages.length === 0 ? (
                              <div className="text-slate-500 px-1 py-2 italic text-[11px]">Belum ada respon</div>
                            ) : (
                              modelMessages.map((msg, idx) => {
                                const hasDetail = msg.format && ['document', 'code', 'statistik', 'mindmap'].includes(msg.format);
                                return (
                                  <div 
                                    key={msg.id} 
                                    className={`p-2 rounded-lg border transition-colors ${
                                      theme === 'dark' 
                                        ? 'bg-[#2c2c2e]/50 border-white/5 hover:bg-[#2c2c2e]/80 cursor-pointer' 
                                        : 'bg-white border-slate-100/80 hover:bg-[#FCFCFC] cursor-pointer'
                                    }`}
                                    onClick={() => {
                                      // Optional: set as active session first if not active
                                      if (!isActive) {
                                        onSelectSession(session.id);
                                      }
                                      if (hasDetail && onOpenMessageDetail) {
                                        onOpenMessageDetail(session.id, msg.id, msg.format!);
                                      }
                                      if (window.innerWidth < 768) onCloseMobile();
                                    }}
                                  >
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="font-semibold text-[10px] opacity-70">Respon {idx + 1}</span>
                                      {hasDetail && (
                                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-semibold ${
                                          theme === 'dark' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600'
                                        }`}>
                                          Buka Detail
                                        </span>
                                      )}
                                    </div>
                                    <div className={`line-clamp-2 text-[11px] ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                                      {msg.text}
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </>
        </div>

         {/* Footer: Unified Row for Profile & Controls */}
        <div className={`px-3 pt-3 pb-4 border-t flex-shrink-0 flex flex-col ${theme === 'dark' ? 'border-white/5 bg-[#1c1c1e]' : 'border-slate-100/80 bg-white'}`}>
          
          {(!isOpen && isCollapsed) ? null : (
            <div className={`mb-4 flex flex-col w-full`}>
              <div className="flex flex-col">
                <button 
                  onClick={() => openLegal('about')} 
                  className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-[#2c2c2e]/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'}`}
                >
                  <Info size={15} />
                  <span className="text-xs font-medium">Tentang Kami</span>
                </button>
                <button 
                  onClick={() => openLegal('faq')} 
                  className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-[#2c2c2e]/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'}`}
                >
                  <HelpCircle size={15} />
                  <span className="text-xs font-medium">Pertanyaan Umum</span>
                </button>
                <button 
                  onClick={() => openLegal('privacy')} 
                  className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-[#2c2c2e]/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'}`}
                >
                  <Shield size={15} />
                  <span className="text-xs font-medium">Kebijakan Privasi</span>
                </button>
                <button 
                  onClick={() => openLegal('terms')} 
                  className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-[#2c2c2e]/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'}`}
                >
                  <FileCheck size={15} />
                  <span className="text-xs font-medium">Syarat & Ketentuan</span>
                </button>
              </div>
            </div>
          )}

          <div className={`flex ${(!isOpen && isCollapsed) ? 'flex-col gap-4 items-center' : 'flex-row items-center justify-between'}`}>
            
             {/* Empty Placeholder or removed profile completely so controls take space nicely, or push controls to right */}
             {(!isCollapsed || isOpen) ? <div></div> : null}

             {/* Action Buttons */}
             <div className={`flex items-center gap-1 w-full flex-row ${(!isOpen && isCollapsed) ? 'flex-col-reverse' : 'justify-between'}`}>
                 
                 <div className={`flex items-center gap-2 ${(!isOpen && isCollapsed) ? 'flex-col' : ''}`}>
                   {(!isCollapsed || isOpen) && (
                     <div className="flex flex-col ml-1">
                       <span className={`text-[9px] md:text-[10px] font-medium tracking-widest opacity-60 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Framework</span>
                       <span className={`text-[10px] md:text-[11px] font-semibold tracking-widest opacity-80 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>AlinTech V.11</span>
                     </div>
                   )}
                 </div>

                   <button 
                      onClick={toggleCollapse}
                      className={`p-2 rounded-lg transition-colors hidden md:block ${
                        theme === 'dark' 
                          ? 'text-slate-400 hover:text-white hover:bg-white/10' 
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                      title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                   >
                      {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                   </button>
             </div>

          </div>
        </div>
      </motion.aside>

      {/* Download Modal */}
      {downloadSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300">
          <div className={`w-full max-w-sm rounded-[1.25rem] shadow-xl border p-5 ${
            theme === 'dark' ? 'bg-[#1c1c1e] border-white/5 text-white' : 'bg-white border-slate-100/80 text-slate-800'
          }`}>
            <h3 className="text-lg font-semibold mb-4">Download Sesi</h3>
            <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Nama File:</p>
            <input 
              type="text"
              value={downloadFileName}
              onChange={(e) => setDownloadFileName(e.target.value)}
              className={`w-full mb-6 p-2 rounded-lg border text-sm outline-none transition-colors ${
                theme === 'dark' 
                  ? 'bg-[#2c2c2e] border-white/5 focus:border-indigo-500 placeholder-slate-500 text-white' 
                  : 'bg-[#FCFCFC] border-slate-100/80 focus:border-indigo-400 placeholder-slate-300 text-slate-800'
              }`}
              placeholder="nama_file.alinlabs"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleConfirmDownload();
                if (e.key === 'Escape') handleCancelDownload();
              }}
            />
            <div className="flex justify-end gap-2">
               <button
                 onClick={handleCancelDownload}
                 className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                   theme === 'dark' ? 'hover:bg-[#2c2c2e] text-slate-300' : 'hover:bg-slate-100 text-slate-600'
                 }`}
               >
                 Batal
               </button>
               <button
                 onClick={handleConfirmDownload}
                 className="px-4 py-2 rounded-lg text-sm font-medium transition-colors bg-indigo-600 hover:bg-indigo-700 text-white"
               >
                 Download
               </button>
            </div>
          </div>
        </div>
      )}

      <AboutModal
        isOpen={legalModalOpen && legalType === 'about'}
        onClose={() => setLegalModalOpen(false)}
        theme={theme}
      />
      <FAQModal
        isOpen={legalModalOpen && legalType === 'faq'}
        onClose={() => setLegalModalOpen(false)}
        theme={theme}
      />
      <PrivacyModal
        isOpen={legalModalOpen && legalType === 'privacy'}
        onClose={() => setLegalModalOpen(false)}
        theme={theme}
      />
      <TermsModal
        isOpen={legalModalOpen && legalType === 'terms'}
        onClose={() => setLegalModalOpen(false)}
        theme={theme}
      />
    </>
  );
};
