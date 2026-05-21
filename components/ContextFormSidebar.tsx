import React from 'react';
import { X, Database, Upload, Download, Sparkles, Loader2, BookOpen, ChevronUp, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ChatSettings } from '../types';
import { AttachmentCard } from './AttachmentCard';
import { ThesisMetadataForm } from './context-sidebar/ThesisMetadataForm';
import { RevisionData } from './context-sidebar/RevisionData';
import { ThesisContextData } from './context-sidebar/ThesisContextData';
import { ReferenceInputForm } from './context-sidebar/ReferenceInputForm';
import { ReferenceList } from './context-sidebar/ReferenceList';
import { useContextSidebar } from '../hooks/useContextSidebar';

interface ContextFormSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ChatSettings;
  onUpdateSettings: (newSettings: ChatSettings) => void;
  theme: 'dark' | 'light';
  authMode: 'locked' | 'authenticated' | 'demo';
}

export const ContextFormSidebar: React.FC<ContextFormSidebarProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  theme,
  authMode,
}) => {
  const {
    isOptimizingData,
    isGeneratingRefInfo,
    isOptimizingRef,
    isOptimizingRev,
    isAnalyzingRev,
    isAnalyzingRef,
    editingData,
    setEditingData,
    editingRef,
    setEditingRef,
    isDataExpanded,
    setIsDataExpanded,
    isRefExpanded,
    setIsRefExpanded,
    isRevExpanded,
    setIsRevExpanded,
    isSyncingPrompt,
    isExtractingVars,
    showVariables,
    setShowVariables,
    syncProgress,
    expandedRefs,
    toggleRefExpand,
    showRefForm,
    setShowRefForm,
    refFormInfo,
    setRefFormInfo,
    attachments,
    setAttachments,
    refAttachments,
    setRefAttachments,
    revAttachments,
    setRevAttachments,
    handlePasteData,
    handleOptimizeData,
    handleExtractDataOnly,
    handleAnalyzeRefFromDataSeb,
    handleOptimizeRef,
    handleExtractRefOnly,
    handleAnalyzeRevision,
    handleOptimizeRev,
    handleExtractRevOnly,
    handleAddReference,
    handleExportContextData,
    handleImportContextData,
    handleExtractVariables,
    handleSyncPrompt,
    availableOptions
  } = useContextSidebar(settings, onUpdateSettings);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const refFileInputRef = React.useRef<HTMLInputElement>(null);
  const revFileInputRef = React.useRef<HTMLInputElement>(null);

  const hasUnextractedData = attachments.some(a => !a.isExtracted);
  const hasUnextractedRef = refAttachments.some(a => !a.isExtracted);
  
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
     const files = Array.from(e.target.files || []);
     if (!files.length) return;
     const newAttachments: any[] = [];
     for (const file of files) {
         newAttachments.push({ 
             name: file.name, 
             mimeType: file.type || 'application/octet-stream', 
             rawFile: file, 
             isExtracted: false 
         });
     }
     setAttachments(prev => [...prev, ...newAttachments]);
     if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRefFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
     const files = Array.from(e.target.files || []);
     if (!files.length) return;
     const newAttachments: any[] = [];
     for (const file of files) {
         newAttachments.push({ 
             name: file.name, 
             mimeType: file.type || 'application/octet-stream', 
             rawFile: file, 
             isExtracted: false 
         });
     }
     setRefAttachments(prev => [...prev, ...newAttachments]);
     if (refFileInputRef.current) refFileInputRef.current.value = '';
  };

  const handleRevFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
     const files = Array.from(e.target.files || []);
     if (!files.length) return;
     const newAttachments: any[] = [];
     for (const file of files) {
         newAttachments.push({ 
             name: file.name, 
             mimeType: file.type || 'application/octet-stream', 
             rawFile: file, 
             isExtracted: false 
         });
     }
     setRevAttachments(prev => [...prev, ...newAttachments]);
     if (revFileInputRef.current) revFileInputRef.current.value = '';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 pointer-events-none">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-[#1c1c1e]/20 backdrop-blur-md pointer-events-auto"
            onClick={onClose}
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 100 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 100 }}
            transition={{ type: 'spring', damping: 32, stiffness: 350, mass: 0.9 }}
            className={`pointer-events-auto relative w-full sm:max-w-2xl h-[90vh] sm:h-auto sm:max-h-[85vh] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)] flex flex-col overflow-hidden sm:rounded-[2rem] rounded-t-[2rem] border-t sm:border ${
              theme === 'dark' 
                ? 'bg-[#1c1c1e] border-white/5 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)]' 
                : 'bg-white border-slate-100/60'
            }`}
          >
            <div className="sm:hidden w-full flex justify-center py-3 flex-shrink-0 absolute top-0 inset-x-0 z-10 pointer-events-none">
              <div className={`w-12 h-1.5 rounded-full ${theme === 'dark' ? 'bg-slate-700/80' : 'bg-slate-200/80'}`}></div>
            </div>
            <div className={`flex items-center justify-between px-5 pt-8 sm:pt-5 pb-4 flex-shrink-0 border-b ${
               theme === 'dark' ? 'border-white/5 bg-[#1c1c1e]/40 backdrop-blur-md' : 'border-slate-50/80 bg-white/50 backdrop-blur-md'
            }`}>
              <div className="flex items-center gap-3">
                 <div className={`p-3 rounded-[1.25rem] shadow-[0_2px_10px_rgb(0,0,0,0.02)] ${
                   theme === 'dark' 
                   ? 'bg-gradient-to-br from-indigo-500/10 to-purple-500/10 text-indigo-400 ring-1 ring-indigo-500/10 text-indigo-500' 
                   : 'bg-gradient-to-br from-indigo-50/50 to-purple-50/50 text-indigo-600 ring-1 ring-indigo-100/50'
                 }`}>
                     <Database size={22} strokeWidth={1.25} className="drop-shadow-[0_2px_10px_rgb(0,0,0,0.02)]" />
                 </div>
                 <div>
                   <h2 className={`text-[17px] font-semibold tracking-wide leading-tight ${theme === 'dark' ? 'text-slate-100' : 'text-slate-800'}`}>
                     Data dan Referensi
                   </h2>
                 </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="file" accept=".alinlabs" className="hidden" id="import-context-data" onChange={handleImportContextData} />
                <button
                  type="button"
                  onClick={() => document.getElementById('import-context-data')?.click()}
                  title="Import Data"
                  className={`hidden sm:block p-2 rounded-xl transition-all duration-300 border ${
                    theme === 'dark' ? 'border-white/5/50 bg-[#2c2c2e]/80 text-slate-300 hover:bg-slate-700 hover:scale-[1.02]' : 'border-slate-100/80/60 bg-white text-slate-600 hover:bg-[#FCFCFC] hover:shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:scale-[1.02]'
                  }`}
                >
                  <Upload size={18} strokeWidth={1.25} />
                </button>
                <button
                  type="button"
                  onClick={handleExportContextData}
                  title="Export Data"
                  className={`hidden sm:block p-2 rounded-xl transition-all duration-300 border ${
                    theme === 'dark' ? 'border-white/5/50 bg-[#2c2c2e]/80 text-slate-300 hover:bg-slate-700 hover:scale-[1.02]' : 'border-slate-100/80/60 bg-white text-slate-600 hover:bg-[#FCFCFC] hover:shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:scale-[1.02]'
                  }`}
                >
                  <Download size={18} strokeWidth={1.25} />
                </button>

                <div data-auth-restricted="true" className="hidden sm:flex pointer-events-auto">
                  <button
                    type="button"
                    onClick={(e) => {
                       const authMode = typeof window !== 'undefined' ? localStorage.getItem('alinlabs_auth_mode') : 'locked';
                       if (authMode !== 'authenticated') {
                           e.preventDefault();
                           return;
                       }
                       handleSyncPrompt();
                    }}
                    disabled={isSyncingPrompt}
                    className={`p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold transition-all duration-300 border flex items-center gap-1.5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ${
                      typeof window !== 'undefined' && localStorage.getItem('alinlabs_auth_mode') !== 'authenticated'
                        ? 'opacity-50 cursor-not-allowed pointer-events-none ' + (theme === 'dark' ? 'border-white/5 bg-[#2c2c2e]/50 text-slate-500' : 'border-slate-100 bg-slate-50 text-slate-400')
                        : (theme === 'dark' ? 'border-white/5/50 bg-[#2c2c2e]/80 text-slate-300 hover:bg-slate-700 hover:scale-[1.02]' : 'border-slate-100/80/60 bg-white text-slate-600 hover:bg-[#FCFCFC] hover:shadow-[0_4px_15px_rgba(0,0,0,0.03)] hover:scale-[1.02]')
                    } ${isSyncingPrompt ? 'opacity-50 cursor-not-allowed sm:w-48 justify-center' : ''}`}
                    title="Sync Prompt"
                  >
                    {isSyncingPrompt ? (
                      <>
                        <Loader2 size={16} strokeWidth={1.25} className="animate-spin" />
                        <span className="hidden sm:inline">{syncProgress ? `Sync (${syncProgress.current}/${syncProgress.total})...` : 'Memulai Sync...'}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={16} strokeWidth={1.25} />
                        <span className="hidden sm:inline">Sync Prompt</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  onClick={onClose}
                  className={`ml-2 p-2 rounded-full transition-all duration-300 ${
                    theme === 'dark' ? 'text-slate-400 hover:bg-[#2c2c2e] hover:text-white hover:scale-[1.02]' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 hover:scale-[1.02]'
                  }`}
                >
                  <X size={20} strokeWidth={1.25} />
                </button>
              </div>
            </div>

            <div className={`flex-1 overflow-y-auto w-full p-6 space-y-8 scrollbar-hide ${ theme === 'dark' ? 'bg-[#0f172a]/50' : 'bg-[#FCFCFC]/50' }`}>
               <ThesisMetadataForm 
                  settings={settings}
                  onUpdateSettings={onUpdateSettings}
                  theme={theme}
                  showVariables={showVariables}
                  setShowVariables={setShowVariables}
                  isExtractingVars={isExtractingVars}
                  handleExtractVariables={handleExtractVariables}
               />

               <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="space-y-4">
                   <div className="flex items-center gap-2.5">
                       <img src="/gambar/google-docs.png" alt="Google Docs" className="w-5 h-5 object-contain block" />
                       <h3 className={`font-semibold tracking-wide text-sm uppercase ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>Link Google Docs</h3>
                   </div>
                   <div className={`relative rounded-xl border ${theme === 'dark' ? 'border-white/5 bg-[#2c2c2e]' : 'border-slate-100 bg-white/90 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)]'} shadow-[0_2px_10px_rgb(0,0,0,0.02)] flex items-center px-4 py-3 focus-within:ring-2 focus-within:ring-blue-500/50 transition-all`}>
                       <input 
                           type="url"
                           placeholder="Paste link Google Docs (Public Editor) di sini..."
                           value={settings.googleDocsLink || ''}
                           onChange={(e) => onUpdateSettings({ ...settings, googleDocsLink: e.target.value })}
                           className={`w-full bg-transparent border-none focus:outline-none text-sm placeholder:text-slate-400 ${
                               theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                           }`}
                       />
                   </div>
               </motion.div>

               <ThesisContextData 
                  theme={theme}
                  settings={settings}
                  onUpdateSettings={onUpdateSettings}
                  isDataExpanded={isDataExpanded}
                  setIsDataExpanded={setIsDataExpanded}
                  editingData={editingData}
                  setEditingData={setEditingData}
                  attachments={attachments}
                  setAttachments={setAttachments}
                  handlePasteData={handlePasteData}
                  fileInputRef={fileInputRef}
                  handleFileSelect={handleFileSelect}
                  hasUnextractedData={hasUnextractedData}
                  handleExtractDataOnly={handleExtractDataOnly}
                  handleOptimizeData={handleOptimizeData}
                  isOptimizingData={isOptimizingData}
               />
               
               <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="space-y-4">
                   <div className="flex items-center justify-between">
                       <div className="flex items-center gap-2.5">
                           <div className={`p-1.5 rounded-md ${theme === 'dark' ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                              <BookOpen size={16} />
                           </div>
                           <h3 className={`font-semibold tracking-wide text-sm uppercase ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>Daftar Referensi</h3>
                       </div>
                       <div className="hidden sm:flex items-center gap-3">
                           {!showRefForm && (
                              <button 
                                 onClick={() => setShowRefForm(!showRefForm)} 
                                 className={`text-xs px-2 py-1.5 rounded-lg border font-medium flex items-center gap-1 transition-colors ${ theme === 'dark' ? 'border-blue-500/30 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20'  : 'border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100' }`}
                              >
                                 + Tambah
                              </button>
                           )}
                       </div>
                   </div>

                   {showRefForm && (
                      <ReferenceInputForm 
                         theme={theme}
                         refFormInfo={refFormInfo}
                         setRefFormInfo={setRefFormInfo}
                         availableOptions={availableOptions}
                         handleAddReference={handleAddReference}
                         isGeneratingRefInfo={isGeneratingRefInfo}
                         setShowRefForm={setShowRefForm}
                      />
                   )}
                   
                   {refAttachments.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2">
                            {refAttachments.map((att, idx) => (
                                <AttachmentCard key={idx} name={att.name} mimeType={att.mimeType} data={att.data} isExtracted={att.isExtracted} theme={theme}
                                    onRemove={() => {
                                        const newAtt = refAttachments.filter((_, i) => i !== idx);
                                        setRefAttachments(newAtt);
                                        if (att.isExtracted) {
                                            onUpdateSettings({ ...settings, dafRefAttachments: newAtt.filter(a => a.isExtracted) as any });
                                        }
                                    }} 
                                />
                            ))}
                        </div>
                    )}

                    <ReferenceList 
                       theme={theme}
                       settings={settings}
                       expandedRefs={expandedRefs}
                       setRefFormInfo={setRefFormInfo}
                       setShowRefForm={setShowRefForm}
                       onUpdateSettings={onUpdateSettings}
                       toggleRefExpand={toggleRefExpand}
                    />
               </motion.div>

                <RevisionData 
                    settings={settings}
                    onUpdateSettings={onUpdateSettings}
                    theme={theme}
                    isRevExpanded={isRevExpanded}
                    setIsRevExpanded={setIsRevExpanded}
                    isOptimizingRev={isOptimizingRev}
                    isAnalyzingRev={isAnalyzingRev}
                    handleAnalyzeRevision={handleAnalyzeRevision}
                    handleOptimizeRev={handleOptimizeRev}
                    handleExtractRevOnly={handleExtractRevOnly}
                    revAttachments={revAttachments}
                    setRevAttachments={setRevAttachments}
                    handleRevFileSelect={handleRevFileSelect}
                    handlePasteData={handlePasteData}
                    hasUnextractedRev={revAttachments.some((a: any) => !a.isExtracted)}
                />

                {/* Extra padding for mobile bottom bar */}
                <div className="h-16 sm:hidden"></div>

            </div>
            
            {/* Mobile Bottom Navigation */}
            <div className={`sm:hidden mt-auto border-t flex justify-around items-center px-4 py-3 flex-shrink-0 z-50 ${theme === 'dark' ? 'border-white/5 bg-[#1c1c1e]' : 'border-slate-100 bg-white'}`}>
                <button
                  type="button"
                  onClick={() => document.getElementById('import-context-data')?.click()}
                  title="Import Data"
                  className={`p-2.5 rounded-xl transition-all duration-300 border ${
                    theme === 'dark' ? 'border-white/5/50 bg-[#2c2c2e]/80 text-slate-300 hover:bg-slate-700' : 'border-slate-100/80/60 bg-white text-slate-600 hover:bg-[#FCFCFC] shadow-[0_2px_10px_rgb(0,0,0,0.02)]'
                  }`}
                >
                  <Upload size={20} strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={handleExportContextData}
                  title="Export Data"
                  className={`p-2.5 rounded-xl transition-all duration-300 border ${
                    theme === 'dark' ? 'border-white/5/50 bg-[#2c2c2e]/80 text-slate-300 hover:bg-slate-700' : 'border-slate-100/80/60 bg-white text-slate-600 hover:bg-[#FCFCFC] shadow-[0_2px_10px_rgb(0,0,0,0.02)]'
                  }`}
                >
                  <Download size={20} strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                     const referensiSection = document.getElementById('referensi-section');
                     if (referensiSection) referensiSection.scrollIntoView({ behavior: 'smooth' });
                     setShowRefForm(true);
                  }}
                  title="Tambah Data"
                  className={`p-2.5 rounded-xl transition-all duration-300 border ${
                    theme === 'dark' ? 'border-white/5/50 bg-[#2c2c2e]/80 text-slate-300 hover:bg-slate-700' : 'border-slate-100/80/60 bg-white text-slate-600 hover:bg-[#FCFCFC] shadow-[0_2px_10px_rgb(0,0,0,0.02)]'
                  }`}
                >
                  <BookOpen size={20} strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                     const localAuthMode = typeof window !== 'undefined' ? localStorage.getItem('alinlabs_auth_mode') : 'locked';
                     if (localAuthMode !== 'authenticated') {
                         e.preventDefault();
                         return;
                     }
                     handleSyncPrompt();
                  }}
                  disabled={isSyncingPrompt}
                  title="Sync Prompt"
                  className={`p-2.5 rounded-xl transition-all duration-300 border ${
                    typeof window !== 'undefined' && localStorage.getItem('alinlabs_auth_mode') !== 'authenticated'
                      ? 'opacity-50 cursor-not-allowed ' + (theme === 'dark' ? 'border-white/5 bg-[#2c2c2e]/50 text-slate-500' : 'border-slate-100 bg-slate-50 text-slate-400')
                      : (theme === 'dark' ? 'border-white/5/50 bg-[#2c2c2e]/80 text-slate-300 hover:bg-slate-700' : 'border-slate-100/80/60 bg-white text-slate-600 hover:bg-[#FCFCFC] shadow-[0_4px_15px_rgba(0,0,0,0.03)]')
                  }`}
                >
                  {isSyncingPrompt ? <Loader2 size={20} strokeWidth={1.5} className="animate-spin" /> : <Sparkles size={20} strokeWidth={1.5} />}
                </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
