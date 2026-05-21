import React from 'react';
import { Database, Copy, ClipboardPaste, Paperclip, ChevronUp, ChevronDown, Edit2, Loader2, FileText, Lightbulb } from 'lucide-react';
import { motion } from 'motion/react';
import { AttachmentCard } from '../AttachmentCard';
import ReactMarkdown from 'react-markdown';
import { ChatSettings } from '../../types';

interface ThesisContextDataProps {
  theme: 'dark' | 'light';
  settings: ChatSettings;
  onUpdateSettings: (s: ChatSettings) => void;
  isDataExpanded: boolean;
  setIsDataExpanded: (v: boolean) => void;
  editingData: boolean;
  setEditingData: (v: boolean) => void;
  attachments: any[];
  setAttachments: (v: any[]) => void;
  handlePasteData: (target: 'dataSeb' | 'dafRef' | 'rev') => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  handleFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  hasUnextractedData: boolean;
  handleExtractDataOnly: () => void;
  handleOptimizeData: () => void;
  isOptimizingData: boolean;
}

export const ThesisContextData: React.FC<ThesisContextDataProps> = ({
  theme,
  settings,
  onUpdateSettings,
  isDataExpanded,
  setIsDataExpanded,
  editingData,
  setEditingData,
  attachments,
  setAttachments,
  handlePasteData,
  fileInputRef,
  handleFileSelect,
  hasUnextractedData,
  handleExtractDataOnly,
  handleOptimizeData,
  isOptimizingData
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="space-y-4"
    >
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
                <div className={`p-1.5 rounded-md ${theme === 'dark' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600'}`}>
                    <Database size={16} />
                </div>
                <h3 className={`font-semibold tracking-wide text-sm uppercase ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>
                    Data Sebelumnya
                </h3>
            </div>
            <div className="flex items-center gap-3">
                <input 
                    type="file" 
                    multiple
                    ref={fileInputRef as any}
                    className="hidden" 
                    onChange={handleFileSelect}
                    accept=".pdf,.doc,.docx,.xlsx,.xls,.txt,.md,.json,.js,.ts,.html,.css,.csv,image/*"
                />
                <button
                    onClick={() => navigator.clipboard.writeText(settings.dataSebelumnya || '')}
                    title="Copy ke Clipboard"
                    className={`p-1 rounded transition-colors ${theme === 'dark' ? 'text-slate-400 hover:text-emerald-400' : 'text-slate-500 hover:text-emerald-600'}`}
                >
                    <Copy size={14} />
                </button>
                <button
                    onClick={() => handlePasteData('dataSeb')}
                    title="Paste dari Clipboard"
                    className={`p-1 rounded transition-colors ${theme === 'dark' ? 'text-slate-400 hover:text-emerald-400' : 'text-slate-500 hover:text-emerald-600'}`}
                >
                    <ClipboardPaste size={14} />
                </button>
                <button
                    onClick={() => {
                        const authMode = typeof window !== 'undefined' ? localStorage.getItem('alinlabs_auth_mode') : 'locked';
                        if (authMode === 'authenticated') {
                            fileInputRef.current?.click();
                        }
                    }}
                    title={typeof window !== 'undefined' && localStorage.getItem('alinlabs_auth_mode') === 'authenticated' ? "Lampirkan File" : "Hanya tersedia di mode penuh"}
                    disabled={typeof window !== 'undefined' && localStorage.getItem('alinlabs_auth_mode') !== 'authenticated'}
                    className={`p-1 rounded transition-colors ${typeof window !== 'undefined' && localStorage.getItem('alinlabs_auth_mode') !== 'authenticated' ? 'opacity-50 cursor-not-allowed' : ''} ${theme === 'dark' ? 'text-slate-400 hover:text-emerald-400' : 'text-slate-500 hover:text-emerald-600'}`}
                >
                    <Paperclip size={14} />
                </button>
                <button 
                    onClick={() => setIsDataExpanded(!isDataExpanded)} 
                    title={isDataExpanded ? 'Sembunyikan' : 'Tampilkan penuh'}
                    className={`p-1 ml-1 rounded transition-colors ${theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-[#2c2c2e]' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200'}`}
                >
                    {isDataExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {!editingData && settings.dataSebelumnya && (
                    <button onClick={() => setEditingData(true)} className={`text-xs flex items-center gap-1 hover:underline ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'}`}>
                        <Edit2 size={12}/> Edit
                    </button>
                )}
            </div>
        </div>
        <p className={`text-sm leading-relaxed ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
            Tempelkan teks, bab sebelumnya (maksimal 4 bab), atau tabulasi data riil yang ingin Anda jadikan fondasi. AI akan mengolah sesuai data ini.
        </p>
        
        <div className="relative group rounded-[1.25rem] overflow-hidden shadow-[0_2px_10px_rgb(0,0,0,0.02)] transition-all duration-300 hover:shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
            <div className={`absolute -inset-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur ${
                theme === 'dark' ? 'bg-gradient-to-r from-emerald-500/30 to-teal-500/30' : 'bg-gradient-to-r from-emerald-400/40 to-teal-400/40'
            }`}></div>
            <div className={`relative rounded-[1.25rem] transition-colors duration-300 border flex flex-col ${
                        theme === 'dark'
                            ? 'bg-[#2c2c2e]/80 border-white/5/50 text-slate-200'
                            : 'bg-white border-slate-100/80 text-slate-800'
                    } ${!isDataExpanded ? 'max-h-[160px]' : 'min-h-[320px]'}`}>
                
                {attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-4 px-5">
                        {attachments.map((att, idx) => (
                            <AttachmentCard 
                                key={idx} 
                                name={att.name} 
                                mimeType={att.mimeType} 
                                data={att.data} isExtracted={att.isExtracted} 
                                onRemove={() => {
                                    const newAtt = attachments.filter((_, i) => i !== idx);
                                    setAttachments(newAtt);
                                    if (att.isExtracted) {
                                        onUpdateSettings({ ...settings, dataSebAttachments: newAtt.filter(a => a.isExtracted) as any });
                                    }
                                }} 
                                theme={theme} 
                            />
                        ))}
                    </div>
                )}

                {(!editingData && settings.dataSebelumnya) ? (
                    <div 
                        className={`p-5 pb-14 cursor-pointer prose prose-sm max-w-none dark:prose-invert overflow-y-auto ${!isDataExpanded ? 'flex-1' : ''}`}
                        onClick={() => setEditingData(true)}
                    >
                        <ReactMarkdown>{settings.dataSebelumnya}</ReactMarkdown>
                    </div>
                ) : (
                    <textarea
                        rows={!isDataExpanded ? 5 : 12}
                        value={settings.dataSebelumnya || ''}
                        onChange={(e) => onUpdateSettings({ ...settings, dataSebelumnya: e.target.value })}
                        onFocus={() => setEditingData(true)}
                        onBlur={(e) => {
                            if (e.relatedTarget && e.currentTarget.parentNode?.contains(e.relatedTarget as Node)) return;
                            setEditingData(false);
                        }}
                        placeholder="[Teks Konteks Tambahan] Ketik/Paste abstrak, data awal, teori pendukung, atau transkrip di sini..."
                        className={`w-full outline-none p-5 pb-14 text-sm leading-relaxed bg-transparent rounded-[1.25rem] placeholder:text-slate-400 dark:placeholder:text-slate-500 overflow-y-auto ${!isDataExpanded ? 'resize-none' : 'resize-y min-h-[250px]'}`}
                    />
                )}
                    <div data-auth-restricted="true" className="absolute bottom-3 right-3 flex pointer-events-auto">
                        <button
                            onClick={(e) => {
                                const authMode = typeof window !== 'undefined' ? localStorage.getItem('alinlabs_auth_mode') : 'locked';
                                if (authMode !== 'authenticated') {
                                    e.preventDefault();
                                    return;
                                }
                                if (hasUnextractedData) {
                                    handleExtractDataOnly();
                                } else {
                                    handleOptimizeData();
                                }
                            }}
                            disabled={isOptimizingData || (!settings.dataSebelumnya && attachments.length === 0)}
                            title={typeof window !== 'undefined' && localStorage.getItem('alinlabs_auth_mode') !== 'authenticated' ? "Hanya tersedia di mode penuh" : (hasUnextractedData ? "Ekstrak text dari lampiran" : "Rapikan dengan AI")}
                            className={`p-2 text-sm font-medium rounded-xl flex items-center justify-center transition-all duration-300 ${
                                typeof window !== 'undefined' && localStorage.getItem('alinlabs_auth_mode') !== 'authenticated' 
                                    ? 'opacity-50 cursor-not-allowed pointer-events-none border border-emerald-500/20 ' + (theme === 'dark' ? 'text-emerald-300/50' : 'text-emerald-600/50') 
                                    : (theme === 'dark' 
                                        ? (hasUnextractedData ? 'bg-gradient-to-r from-blue-500/20 to-indigo-500/20 text-blue-300 hover:from-blue-500/30 hover:to-indigo-500/30 border border-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed' : 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 hover:from-emerald-500/30 hover:to-teal-500/30 border border-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed') 
                                        : (hasUnextractedData ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none' : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-emerald-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none'))
                            }`}
                        >
                            {isOptimizingData ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : (
                                hasUnextractedData ? <FileText size={16} /> : <Lightbulb size={16} />
                            )}
                        </button>
                    </div>
            </div>
        </div>
    </motion.div>
  );
};
