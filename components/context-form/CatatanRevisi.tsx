import React, { useRef } from 'react';
import { Edit2, Copy, ClipboardPaste, Paperclip, ChevronUp, ChevronDown, Loader2, Sparkles, FileText, Lightbulb } from 'lucide-react';
import { motion } from 'motion/react';
import { AttachmentCard } from '../AttachmentCard';
import { ChatSettings } from '../../types';

interface CatatanRevisiProps {
  settings: ChatSettings;
  onUpdateSettings: (s: ChatSettings) => void;
  theme: 'dark' | 'light';
  isRevExpanded: boolean;
  setIsRevExpanded: (s: boolean) => void;
  revAttachments: any[];
  setRevAttachments: (arr: any[]) => void;
  handleRevFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handlePasteData: (target: 'rev') => void;
  handleAnalyzeRevision: () => void;
  hasUnextractedRev: boolean;
  handleExtractRevOnly: () => void;
  handleOptimizeRev: () => void;
  isAnalyzingRev: boolean;
  isOptimizingRev: boolean;
}

export const CatatanRevisi: React.FC<CatatanRevisiProps> = ({
  settings,
  onUpdateSettings,
  theme,
  isRevExpanded,
  setIsRevExpanded,
  revAttachments,
  setRevAttachments,
  handleRevFileSelect,
  handlePasteData,
  handleAnalyzeRevision,
  hasUnextractedRev,
  handleExtractRevOnly,
  handleOptimizeRev,
  isAnalyzingRev,
  isOptimizingRev
}) => {
  const revFileInputRef = useRef<HTMLInputElement>(null);

  return (
    <motion.div 
       initial={{ opacity: 0, y: 20 }}
       animate={{ opacity: 1, y: 0 }}
       transition={{ delay: 0.3 }}
       className="space-y-4"
    >
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
                <div className={`p-1.5 rounded-md ${theme === 'dark' ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-600'}`}>
                   <Edit2 size={16} />
                </div>
                <h3 className={`font-semibold tracking-wide text-sm uppercase ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>
                    Catatan Revisi / Instruksi
                </h3>
            </div>
            <div className="flex items-center gap-3">
                 <input 
                     type="file" 
                     multiple
                     ref={revFileInputRef}
                     className="hidden" 
                     onChange={handleRevFileSelect}
                     accept=".pdf,.doc,.docx,.xlsx,.xls,.txt,.md,.json,.js,.ts,.html,.css,.csv,image/*"
                 />
                 <button
                     onClick={() => navigator.clipboard.writeText(settings.catatanRevisi || '')}
                     title="Copy ke Clipboard"
                     className={`p-1 rounded transition-colors ${theme === 'dark' ? 'text-slate-400 hover:text-amber-400' : 'text-slate-500 hover:text-amber-600'}`}
                 >
                     <Copy size={14} />
                 </button>
                 <button
                     onClick={() => handlePasteData('rev')}
                     title="Paste dari Clipboard"
                     className={`p-1 rounded transition-colors ${theme === 'dark' ? 'text-slate-400 hover:text-amber-400' : 'text-slate-500 hover:text-amber-600'}`}
                 >
                     <ClipboardPaste size={14} />
                 </button>
                 <button
                     onClick={() => {
                         const authMode = typeof window !== 'undefined' ? localStorage.getItem('alinlabs_auth_mode') : 'locked';
                         if (authMode === 'authenticated') {
                            revFileInputRef.current?.click();
                         }
                     }}
                     title={typeof window !== 'undefined' && localStorage.getItem('alinlabs_auth_mode') === 'authenticated' ? "Lampirkan File" : "Hanya tersedia di mode penuh"}
                     disabled={typeof window !== 'undefined' && localStorage.getItem('alinlabs_auth_mode') !== 'authenticated'}
                     className={`p-1 rounded transition-colors ${typeof window !== 'undefined' && localStorage.getItem('alinlabs_auth_mode') !== 'authenticated' ? 'opacity-50 cursor-not-allowed' : ''} ${theme === 'dark' ? 'text-slate-400 hover:text-amber-400' : 'text-slate-500 hover:text-amber-600'}`}
                 >
                     <Paperclip size={14} />
                 </button>
                 <button 
                     onClick={() => setIsRevExpanded(!isRevExpanded)} 
                     title={isRevExpanded ? 'Sembunyikan' : 'Tampilkan penuh'}
                     className={`p-1 ml-1 rounded transition-colors ${theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-[#2c2c2e]' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200'}`}
                 >
                     {isRevExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                 </button>
            </div>
        </div>
        
        <div className="relative group rounded-[1.25rem] overflow-hidden shadow-[0_2px_10px_rgb(0,0,0,0.02)] transition-all duration-300 hover:shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
            <div className={`absolute -inset-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur ${
                theme === 'dark' ? 'bg-gradient-to-r from-amber-500/30 to-orange-500/30' : 'bg-gradient-to-r from-amber-400/40 to-orange-400/40'
            }`}></div>
            <div className={`relative bg-white dark:bg-[#1c1c1e] rounded-[1.25rem] transition-colors duration-300 border flex flex-col ${
                theme === 'dark'
                   ? 'bg-[#2c2c2e]/80 border-white/5/50 text-slate-200'
                   : 'bg-white border-slate-100/80 text-slate-800'
            } ${!isRevExpanded ? 'max-h-[160px]' : 'min-h-[180px]'}`}>
                 {revAttachments.length > 0 && (
                     <div className="flex flex-wrap gap-2 pt-4 px-5">
                         {revAttachments.map((att, idx) => (
                             <AttachmentCard 
                                 key={idx} 
                                 name={att.name} 
                                 mimeType={att.mimeType} 
                                 data={att.data} isExtracted={att.isExtracted} 
                                 onRemove={() => {
                                     const newAtt = revAttachments.filter((_, i) => i !== idx);
                                     setRevAttachments(newAtt);
                                     if (att.isExtracted) {
                                         onUpdateSettings({ ...settings, catatanRevisiAttachments: newAtt.filter(a => a.isExtracted) as {name: string, mimeType: string, data: string, isExtracted?: boolean}[] });
                                     }
                                 }} 
                                 theme={theme} 
                             />
                         ))}
                     </div>
                 )}
                <textarea
                    rows={!isRevExpanded ? 5 : 8}
                    value={settings.catatanRevisi || ''}
                    onChange={(e) => onUpdateSettings({ ...settings, catatanRevisi: e.target.value })}
                    placeholder="Misalnya: 'Mohon fokus pada aspek partisipasi...' atau tambahkan instruksi khusus..."
                    className={`w-full outline-none p-5 text-sm leading-relaxed bg-transparent rounded-[1.25rem] placeholder:text-slate-400 dark:placeholder:text-slate-500 pb-16 overflow-y-auto ${!isRevExpanded ? 'resize-none flex-1' : 'resize-y min-h-[120px]'}`}
                />
                
                <div className="absolute bottom-3 right-3 flex items-center gap-2">
                    {(!settings.catatanRevisi || settings.catatanRevisi.trim() === '') && settings.dataSebelumnya && (
                        <button
                            onClick={handleAnalyzeRevision}
                            disabled={isAnalyzingRev}
                            title="Analisa Otomatis dari Data Sebelumnya"
                            className={`px-3 py-2 text-xs font-medium rounded-xl flex items-center justify-center transition-all duration-300 gap-1.5 ${
                                theme === 'dark' 
                                    ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 hover:from-amber-500/30 hover:to-orange-500/30 border border-amber-500/20 disabled:opacity-50' 
                                    : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-amber-500/25 disabled:opacity-50 border border-amber-500/20'
                            }`}
                        >
                            {isAnalyzingRev ? (
                                <Loader2 size={14} className="animate-spin" />
                            ) : (
                                <Sparkles size={14} />
                            )}
                            Analisa Revisi
                        </button>
                    )}
                    <div data-auth-restricted="true" className="flex pointer-events-auto">
                        <button
                            onClick={(e) => {
                                const authMode = typeof window !== 'undefined' ? localStorage.getItem('alinlabs_auth_mode') : 'locked';
                                if (authMode !== 'authenticated') {
                                    e.preventDefault();
                                    return;
                                }
                                if (hasUnextractedRev) {
                                    handleExtractRevOnly();
                                } else {
                                    handleOptimizeRev();
                                }
                            }}
                            disabled={isOptimizingRev || (!settings.catatanRevisi && revAttachments.length === 0)}
                            title={typeof window !== 'undefined' && localStorage.getItem('alinlabs_auth_mode') !== 'authenticated' ? "Hanya tersedia di mode penuh" : (hasUnextractedRev ? "Ekstrak text dari lampiran" : "Rapikan dengan AI")}
                            className={`p-2 text-sm font-medium rounded-xl flex items-center justify-center transition-all duration-300 ${
                                typeof window !== 'undefined' && localStorage.getItem('alinlabs_auth_mode') !== 'authenticated' 
                                    ? 'opacity-50 cursor-not-allowed border pointer-events-none ' + (theme === 'dark' ? 'border-blue-500/20 text-blue-300/50' : 'border-blue-500/20 text-blue-600/50') 
                                    : (theme === 'dark' 
                                    ? 'bg-gradient-to-r from-blue-500/20 to-indigo-500/20 text-blue-300 hover:from-blue-500/30 hover:to-indigo-500/30 border border-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed' 
                                    : 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none')
                            }`}
                        >
                            {isOptimizingRev ? (
                                <Loader2 size={16} className="animate-spin text-blue-300" />
                            ) : (
                                hasUnextractedRev ? <FileText size={16} /> : <Lightbulb size={16} />
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </motion.div>
  );
};
