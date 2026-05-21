import React, { useRef, useEffect, useState } from 'react';
import { Send, StopCircle, Sparkles, Paperclip, X, Mic, Lightbulb } from 'lucide-react';
import { PromptFile, OutputFormat, ChatSettings } from '../../types';
import { Attachment } from '../../hooks/useChatLogic';
import { demoPrompts } from '../../lib/demoData';

interface ChatInputAreaProps {
  theme: 'dark' | 'light';
  authMode: 'locked' | 'authenticated' | 'demo';
  inputValue: string;
  setInputValue: (val: string) => void;
  inputRows: number;
  setInputRows: (rows: number) => void;
  attachment: Attachment | null;
  isUploadingAttachment: boolean;
  isLoading: boolean;
  isOptimizing: boolean;
  activeModelName: string;
  nextPromptRecommendation: PromptFile | null;
  lastSentPromptPath: string | null;
  settings: ChatSettings;
  handleUpdateSettings: (s: ChatSettings) => void;
  setInsertedPromptPath: (path: string | null) => void;
  handleSendMessage: (override?: string) => void;
  handleStopGeneration: () => void;
  handleOptimizePrompt: () => void;
  setIsSettingsViewOpen: (open: boolean) => void;
  isSettingsViewOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  setIsNotesSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isNotesSidebarOpen: boolean;
  fileInputRef: React.RefObject<HTMLInputElement>;
  handleFileSelect: (e: React.ChangeEvent<HTMLInputElement> | DragEvent) => void;
  removeAttachment: () => void;
  setIsVoiceMode: (open: boolean) => void;
  inputRef: React.RefObject<HTMLTextAreaElement>;
}

const formatPromptName = (name: string) => {
    let formatted = name.replace(/\.md$/, '');
    const parts = formatted.split('-');
    
    // Check if first part is a number and extract it
    let prefix = '';
    if (parts.length > 0 && !isNaN(Number(parts[0]))) {
        const numLine = Number(parts[0]);
        parts.shift();
        prefix = `${numLine}. `;
    }
    
    const title = parts.map(word => {
        // Format bab1 -> Bab I, bab2 -> Bab II
        const babMatch = word.match(/^bab([0-9]+)$/);
        if (babMatch) {
            const num = parseInt(babMatch[1], 10);
            const roman = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][num] || num;
            return `Bab ${roman}`;
        }
        return word.charAt(0).toUpperCase() + word.slice(1);
    }).join(' ');
    
    return `${prefix}${title}`;
};

export const ChatInputArea: React.FC<ChatInputAreaProps> = ({
  theme,
  authMode,
  inputValue,
  setInputValue,
  inputRows,
  setInputRows,
  attachment,
  isUploadingAttachment,
  isLoading,
  isOptimizing,
  activeModelName,
  nextPromptRecommendation,
  lastSentPromptPath,
  settings,
  handleUpdateSettings,
  setInsertedPromptPath,
  handleSendMessage,
  handleStopGeneration,
  handleOptimizePrompt,
  setIsSettingsViewOpen,
  isSettingsViewOpen,
  setIsSidebarOpen,
  setIsNotesSidebarOpen,
  isNotesSidebarOpen,
  fileInputRef,
  handleFileSelect,
  removeAttachment,
  setIsVoiceMode,
  inputRef,
}) => {
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [usedDemoPrompts, setUsedDemoPrompts] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('ailab_demo_prompts_used');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // clear state if authMode is not demo (optional, but it means they can keep it if they return)
  // Actually, we keep it in case they switch back to demo.

  useEffect(() => {
    const handlePromptsCleared = () => {
        setUsedDemoPrompts([]);
    };
    window.addEventListener('demo_prompts_cleared', handlePromptsCleared);
    return () => window.removeEventListener('demo_prompts_cleared', handlePromptsCleared);
  }, []);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    
    // Auto Resize Logic
    if (inputRef.current) {
        inputRef.current.style.height = 'auto';
        const newHeight = Math.min(inputRef.current.scrollHeight, 250);
        inputRef.current.style.height = `${newHeight}px`;
        setIsOverflowing(inputRef.current.scrollHeight > 250);
        
        // Detect if multiline to switch alignment
        const isMultiline = inputRef.current.scrollHeight > 50 || e.target.value.includes('\n');
        setInputRows(isMultiline ? 2 : 1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const showMic = !inputValue.trim() && !attachment && !isLoading && !isUploadingAttachment;

  return (
    <div className={`p-4 md:p-6 sticky bottom-0 z-20 ${
      theme === 'dark' 
        ? 'bg-gradient-to-t from-[#020617] via-[#020617] to-transparent' 
        : 'bg-gradient-to-t from-slate-50 via-slate-50 to-transparent'
    }`}>
      <div className="w-full px-4 md:px-8 mx-auto relative">
        
        {/* Demo Prompts */}
        {authMode === 'demo' && !isLoading && !isOptimizing && (
            <div className="flex overflow-x-auto gap-4 mb-3 pb-2 hide-scrollbar" style={{ maxHeight: '250px', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                {Object.entries(
                    demoPrompts.filter(p => !usedDemoPrompts.includes(p.name)).reduce((acc, prompt) => {
                        if (!acc[prompt.category]) acc[prompt.category] = [];
                        acc[prompt.category].push(prompt);
                        return acc;
                    }, {} as Record<string, typeof demoPrompts>)
                ).map(([category, prompts]) => (
                    <div key={category} className="flex flex-col gap-1.5 shrink-0">
                        <span className={`text-[10px] font-semibold tracking-wider uppercase pl-1 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                            {category}
                        </span>
                        <div className="flex gap-2">
                            {prompts.map((prompt) => (
                                <button
                                    key={prompt.name}
                                    onClick={() => {
                                        let suggestedFormat = prompt.suggestedFormat || 'document';
                                        handleUpdateSettings({
                                            ...settings,
                                            outputFormat: suggestedFormat as OutputFormat
                                        });
                                        // add to used
                                        const updated = [...usedDemoPrompts, prompt.name];
                                        setUsedDemoPrompts(updated);
                                        localStorage.setItem('ailab_demo_prompts_used', JSON.stringify(updated));

                                        setInputValue(prompt.content);
                                        setInsertedPromptPath(prompt.path);
                                        handleSendMessage(prompt.content);
                                    }}
                                    className={`flex-shrink-0 px-3 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap ${
                                        theme === 'dark'
                                            ? 'border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300'
                                            : 'border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 shadow-sm'
                                    }`}
                                >
                                    {formatPromptName(prompt.name)}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        )}

        {/* Recommendation Prompt */}
        {nextPromptRecommendation && !isLoading && !isOptimizing && authMode !== 'demo' && (
            <div className={`absolute bottom-full right-0 mb-3 ml-2 flex justify-end animate-in fade-in zoom-in duration-300 pointer-events-auto`}>
                <div className={`flex items-stretch rounded-[1.25rem] shadow-[0_8px_30px_rgb(0,0,0,0.08)] overflow-hidden transition-transform hover:scale-[1.02] active:scale-[0.98] ${
                    theme === 'dark' 
                        ? 'bg-gradient-to-br from-indigo-500 to-indigo-700 text-white' 
                        : 'bg-gradient-to-br from-indigo-400 to-indigo-600 text-white'
                }`}>
                    <button
                        onClick={() => {
                            const engine = settings.statistikEngine || 'SPSS';
                            let processedContent = nextPromptRecommendation.content;
                            processedContent = processedContent.replace(/IBM SPSS/g, engine);
                            processedContent = processedContent.replace(/\bSPSS\b/g, engine);
                            processedContent = processedContent.replace(/software statistik [a-zA-Z]+/gi, `software statistik ${engine}`);

                            let suggestedFormat = 'document';
                            const promptNameLower = nextPromptRecommendation.name.toLowerCase();
                            if (promptNameLower.includes('statistik')) {
                                suggestedFormat = 'statistik';
                            } else if (promptNameLower.includes('mindmap') || promptNameLower.includes('kerangka')) {
                                suggestedFormat = 'mindmap';
                            } else if (promptNameLower.includes('code')) {
                                suggestedFormat = 'code';
                            }

                            handleUpdateSettings({
                                ...settings,
                                outputFormat: suggestedFormat as OutputFormat
                            });

                            setInputValue(processedContent);
                            setInsertedPromptPath(nextPromptRecommendation.path);
                            if (inputRef.current) {
                                inputRef.current.focus();
                                setTimeout(() => {
                                    if(inputRef.current) {
                                        inputRef.current.style.height = 'auto';
                                        inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 250)}px`;
                                        setIsOverflowing(inputRef.current.scrollHeight > 250);
                                        setInputRows(nextPromptRecommendation.content.split('\n').length > 1 ? 2 : 1);
                                    }
                                }, 0);
                            }
                        }}
                        className={`shrink-0 max-w-[200px] md:max-w-xs truncate flex items-center gap-1.5 px-3 md:px-4 py-2 text-[12.5px] font-medium transition-all border-r ${
                            theme === 'dark' 
                                ? 'border-white/10 hover:bg-white/10' 
                                : 'border-white/20 hover:bg-white/10'
                        }`}
                    >
                        <span className="truncate">{nextPromptRecommendation.path === lastSentPromptPath ? 'Ulang:' : 'Lanjut:'} {formatPromptName(nextPromptRecommendation.name)}</span>
                    </button>
                    <button
                        onClick={async () => {
                            const engine = settings.statistikEngine || 'SPSS';
                            let processedContent = nextPromptRecommendation.content;
                            processedContent = processedContent.replace(/IBM SPSS/g, engine);
                            processedContent = processedContent.replace(/\bSPSS\b/g, engine);
                            processedContent = processedContent.replace(/software statistik [a-zA-Z]+/gi, `software statistik ${engine}`);

                            let suggestedFormat = 'document';
                            const promptNameLower = nextPromptRecommendation.name.toLowerCase();
                            if (promptNameLower.includes('statistik')) {
                                suggestedFormat = 'statistik';
                            } else if (promptNameLower.includes('mindmap') || promptNameLower.includes('kerangka')) {
                                suggestedFormat = 'mindmap';
                            } else if (promptNameLower.includes('code')) {
                                suggestedFormat = 'code';
                            }

                            handleUpdateSettings({
                                ...settings,
                                outputFormat: suggestedFormat as OutputFormat
                            });

                            setInsertedPromptPath(nextPromptRecommendation.path);
                            handleSendMessage(processedContent);
                        }}
                        title="Kirim Langsung"
                        className={`px-3 flex items-center justify-center transition-colors hover:bg-white/10`}
                    >
                        <Send size={14} />
                    </button>
                </div>
            </div>
        )}

        {/* Attachment Preview */}
        {(isUploadingAttachment || attachment) && (
            <div className={`absolute bottom-full left-0 mb-2 p-2 rounded-xl flex items-center gap-3 border shadow-[0_8px_30px_rgb(0,0,0,0.04)] animate-in slide-in-from-bottom-2 ${
                theme === 'dark' ? 'bg-[#2c2c2e] border-indigo-500/50' : 'bg-white border-indigo-200'
            }`}>
                <div className="w-12 h-12 rounded-lg bg-black/20 overflow-hidden flex items-center justify-center">
                    {isUploadingAttachment ? (
                         <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    ) : attachment?.type === 'image' ? (
                        <img src={`data:${attachment.mimeType};base64,${attachment.data}`} alt="preview" className="w-full h-full object-cover" />
                    ) : (
                        <Paperclip size={20} className={theme === 'dark' ? 'text-slate-300' : 'text-slate-600'} />
                    )}
                </div>
                <div className="flex-1 min-w-0 pr-4">
                    <p className={`text-xs font-medium truncate max-w-[150px] ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{isUploadingAttachment ? 'Memproses File...' : attachment?.name}</p>
                    <p className="text-[10px] text-slate-500 uppercase">{isUploadingAttachment ? 'Loading...' : 'Terlampir'}</p>
                </div>
                {!isUploadingAttachment && (
                    <button 
                        onClick={removeAttachment}
                        className="p-1 rounded-full hover:bg-red-500/20 text-slate-500 hover:text-red-500 transition-colors"
                    >
                        <X size={14} />
                    </button>
                )}
            </div>
        )}

        <div className={`relative flex gap-2 p-2 md:p-3 rounded-[2rem] transition-all duration-300 border ${
          inputRows > 1 ? 'items-end' : 'items-center'
        } ${
          theme === 'dark' 
            ? 'bg-[#1c1c1e]/90 backdrop-blur-xl border-white/5 shadow-2xl shadow-black/50' 
            : 'bg-white/90 backdrop-blur-xl border-slate-100/80 shadow-xl shadow-slate-200/60' 
        }`}>
           
           <div className="flex items-center gap-1">
              
              {/* Attachment Button */}
              <div className="relative">
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden" 
                    onChange={handleFileSelect}
                    accept="image/*,.pdf,.doc,.docx,.txt,.md,.js,.ts,.py,.java,.c,.cpp,.h,.css,.html,.json"
                  />
                  <button
                    onClick={() => {
                        if (authMode === 'authenticated') {
                            fileInputRef.current?.click();
                        } else {
                            // Do nothing or maybe open auth modal? It's better to just disable it.
                        }
                    }}
                    disabled={authMode !== 'authenticated' || isUploadingAttachment}
                    className={`p-2 rounded-full transition-all shrink-0 ${
                        attachment 
                            ? 'text-indigo-400 bg-indigo-500/10'
                            : (authMode !== 'authenticated' ? 'opacity-50 cursor-not-allowed text-slate-500' : (theme === 'dark' ? 'text-slate-400 hover:text-indigo-400 hover:bg-white/5' : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100'))
                    }`}
                    title={authMode === 'authenticated' ? "Lampirkan File" : "Hanya tersedia di mode penuh"}
                    >
                    <Paperclip size={20} />
                  </button>
              </div>

           </div>

           <textarea
              ref={inputRef}
              value={inputValue}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder={authMode === 'demo' ? "Pilih rekomendasi prompt di atas..." : "Tulis sesuatu ..."}
              disabled={isLoading || isOptimizing || isUploadingAttachment || authMode === 'demo'}
              rows={1}
              className={`flex-1 min-w-0 bg-transparent border-0 border-none ring-0 outline-none focus:ring-0 focus:outline-none resize-none px-1 py-1 text-sm md:text-base leading-relaxed max-h-[120px] md:max-h-[250px] ${isOverflowing ? 'overflow-y-auto' : 'overflow-hidden'} ${
                theme === 'dark' ? 'text-slate-200 placeholder-slate-500' : 'text-slate-800 placeholder-slate-300'
              }`}
              style={{ minHeight: '24px' }}
           />
           
           {/* Send or Voice Button */}
           <div className="flex items-center gap-1">
             <button
                onClick={handleOptimizePrompt}
                disabled={authMode !== 'authenticated' || !inputValue.trim() || isOptimizing}
                className={`p-2.5 transition-all shrink-0 ${
                  isOptimizing
                    ? 'bg-blue-500/20 text-blue-500 animate-pulse rounded-xl'
                    : (theme === 'dark' ? 'text-slate-400 hover:text-indigo-400 hover:bg-white/5 rounded-full' : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-full')
                } ${authMode !== 'authenticated' || !inputValue.trim() ? 'opacity-50 cursor-not-allowed' : 'opacity-100'}`}
                title={authMode === 'authenticated' ? "Perbaiki & Percantik Prompt" : "Hanya tersedia di mode penuh"}
              >
                <Lightbulb size={20} />
             </button>

             {showMic ? (
                 <div className="relative group/mic">
                     <button
                      onClick={() => setIsVoiceMode(true)}
                      className={`p-2.5 rounded-full transition-all duration-300 shrink-0 ${
                          theme === 'dark' 
                          ? 'bg-white/10 hover:bg-white/20 text-white' 
                          : 'bg-slate-100 hover:bg-slate-200 text-indigo-600'
                      }`}
                     >
                         <Mic size={20} />
                     </button>
                     <div className={`absolute bottom-full right-0 mb-3 px-3 py-2 rounded-xl text-xs font-medium opacity-0 group-hover/mic:opacity-100 pointer-events-none transition-all duration-300 z-50 whitespace-nowrap shadow-xl transform translate-y-1 group-hover/mic:translate-y-0 ${
                         theme === 'dark'
                         ? 'bg-[#2c2c2e] text-slate-200 border border-white/5/50'
                         : 'bg-white text-slate-700 border border-slate-100/80'
                     }`}>
                         Alin Live Voice
                         <div className={`absolute -bottom-1.5 right-4 w-3 h-3 rotate-45 border-r border-b ${
                             theme === 'dark'
                             ? 'bg-[#2c2c2e] border-white/5/50'
                             : 'bg-white border-slate-100/80'
                         }`}></div>
                     </div>
                 </div>
             ) : (
              <button
                  onClick={isLoading ? handleStopGeneration : () => handleSendMessage()}
                  disabled={isOptimizing || isUploadingAttachment || (!isLoading && !inputValue.trim() && !attachment)}
                  className={`p-2.5 rounded-full transition-all duration-300 shrink-0 ${
                  isLoading || isOptimizing
                      ? (theme === 'dark' ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-red-100 text-red-500 hover:bg-red-200')
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-[1.02] active:scale-95'
                  }`}
                  title={isLoading ? "Hentikan Generasi" : "Kirim Pesan"}
              >
                  {isLoading ? (
                  <StopCircle size={20} className="animate-pulse" />
                  ) : (
                  <Send size={20} className="ml-0.5" />
                  )}
              </button>
             )}
           </div>
        </div>
        
        <div className="text-center mt-3">
          <p className={`text-[10px] tracking-wide ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'}`}>
            &copy; Artificial Intelligent Labolatories Indonesia
          </p>
        </div>
      </div>
    </div>
  );
};

