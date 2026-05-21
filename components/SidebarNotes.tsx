import React, { useState, useEffect } from 'react';
import { FileText, X, FileCode, ChevronDown, ChevronRight, CornerDownLeft, BookOpen, Copy, Check, Sparkles, RefreshCcw, Edit2, Send, ArrowLeft, CheckCircle2, Upload, Download, Plus } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'motion/react';

import { ChatSettings, PromptFile } from '../types';
import { storage } from '../lib/storage';
import { encodeAlinlabsData, decodeAlinlabsData, generateFileName, downloadFileAs } from '../lib/utils';

interface SidebarNotesProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
  settings?: ChatSettings;
  onUpdateSettings?: (newSettings: ChatSettings) => void;
  onInsertPrompt?: (content: string, isSystemInstruction?: boolean, suggestedFormat?: string, promptPath?: string, autoSend?: boolean, systemInstructionContent?: string) => void;
  onPromptsLoaded?: (prompts: PromptFile[]) => void;
  checkedPrompts?: Record<string, boolean>;
  onTogglePromptCheck?: (path: string, isChecked: boolean) => void;
}

export const SidebarNotes: React.FC<SidebarNotesProps> = ({ 
  isOpen, onClose, theme, settings, onUpdateSettings, onInsertPrompt,
  onPromptsLoaded, checkedPrompts = {}, onTogglePromptCheck 
}) => {
  const [notes, setNotes] = useState('');
  const [activeTab, setActiveTab] = useState<'general'>('general');
  const [prompts, setPrompts] = useState<PromptFile[]>([]);
  const [rawPrompts, setRawPrompts] = useState<PromptFile[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedPrompts, setExpandedPrompts] = useState<string[]>([]);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);
  const [isLoadingPrompts, setIsLoadingPrompts] = useState(false);
  const [editingPromptPath, setEditingPromptPath] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const currentTab = activeTab;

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

  const getGroupName = (name: string): string => {
    const lowerName = name.toLowerCase();
    
    if (lowerName.includes('diskusi')) return 'Chat & Diskusi';
    if (lowerName.includes('poster')) return 'Gambar & Visual';
    if (lowerName.includes('jurnal')) return 'Dokument Ilmiah';
    if (lowerName.includes('data')) return 'Data Statistik';
    if (lowerName.includes('ide')) return 'Mind Mapping';
    if (lowerName.includes('landing')) return 'Coding';

    return 'UMUM';
  };

  const activeFilteredPrompts = prompts
    .filter(p => p.category === activeTab)
    .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.content.toLowerCase().includes(searchQuery.toLowerCase()));

  const groupedActivePrompts: { group: string; items: PromptFile[]; startIndex: number }[] = [];
  let currentGroupIdx = 0;
  
  const groupsMap = new Map<string, PromptFile[]>();
  activeFilteredPrompts.forEach((p) => {
    const groupName = getGroupName(p.name);
    if (!groupsMap.has(groupName)) {
      groupsMap.set(groupName, []);
    }
    groupsMap.get(groupName)!.push(p);
  });

  const groupOrder = [
    'Chat & Diskusi',
    'Gambar & Visual',
    'Dokument Ilmiah',
    'Data Statistik',
    'Mind Mapping',
    'Coding'
  ];

  for (const groupName of groupOrder) {
    if (groupsMap.has(groupName)) {
      const items = groupsMap.get(groupName)!;
      groupedActivePrompts.push({ group: groupName, items, startIndex: currentGroupIdx });
      currentGroupIdx += items.length;
    }
  }

  // Fallback for any other groups
  for (const [group, items] of groupsMap.entries()) {
    if (!groupOrder.includes(group)) {
      groupedActivePrompts.push({ group, items, startIndex: currentGroupIdx });
      currentGroupIdx += items.length;
    }
  }

  const HighlightText = ({ text, highlight }: { text: string; highlight: string }) => {
    if (!highlight.trim()) return <>{text}</>;
    const regex = new RegExp(`(${highlight})`, 'gi');
    const parts = text.split(regex);
    return (
      <>
        {parts.map((part, i) => 
          part.toLowerCase() === highlight.toLowerCase() ? (
            <mark key={i} className="bg-yellow-300 dark:bg-amber-500/50 text-slate-900 dark:text-white rounded-sm px-0.5" title="ini huruf yang anda cari">{part}</mark>
          ) : (
            part
          )
        )}
      </>
    );
  };

  const togglePrompt = (path: string) => {
    setExpandedPrompts(prev => 
      prev.includes(path) 
        ? prev.filter(p => p !== path)
        : [...prev, path]
    );
  };

  useEffect(() => {
    storage.setItem('ai_labolatorium_notes', notes, 500);
  }, [notes]);

  useEffect(() => {
    storage.getItem<string>('ai_labolatorium_notes').then(savedNotes => {
        if (savedNotes) {
          setNotes(savedNotes);
        }
    });

    if (isOpen) {
        loadPrompts();
    }
  }, [isOpen]);

  const loadPrompts = async (forceRefresh: boolean = false) => {
    setIsLoadingPrompts(true);
    if (forceRefresh) {
        await new Promise(r => setTimeout(r, 600)); // give some visual feedback time
    }
    
    try {
      const modules = import.meta.glob('/prompts/**/*.md', { query: '?raw', import: 'default' });
      const loadedPrompts: PromptFile[] = [];
      
      for (const path in modules) {
        const content = await modules[path]() as string;
        
        const parts = path.split('/');
        const filename = parts.pop() || path;
        
        let category: 'general' | 'other' = 'other';
        if (parts.includes('general')) category = 'general';
        else category = 'general'; // Default basically for everything now
        
        loadedPrompts.push({ name: filename, content, category, path });
      }
      
      loadedPrompts.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

      // Also restore any custom prompts that might be saved in settings
      // and aren't loaded from the files
      if (settings?.customPrompts) {
         Object.keys(settings.customPrompts).forEach(path => {
            if (path.startsWith('custom/') || path.startsWith('imported/')) {
                 if (!loadedPrompts.some(p => p.path === path)) {
                     loadedPrompts.push({
                         name: path.split('/').pop() || path,
                         content: settings.customPrompts![path],
                         category: 'general', // Default fallback
                         path: path
                     });
                 }
            }
         });
      }

      // Deduplicate prompts by category and formatted name to avoid duplicate UI entries
      const uniquePromptsMap = new Map<string, PromptFile>();
      
      const formatNameForDedup = (name: string) => {
        let formatted = name.replace(/^\d+-/, ''); // Removes things like 00-, 01-
        formatted = formatted.replace(/\.md$/, '');
        formatted = formatted.replace(/-/g, ' ');
        return formatted.replace(/\b\w/g, l => l.toUpperCase());
      };

      for (const p of loadedPrompts) {
         const visualName = formatNameForDedup(p.name);
         const key = `${p.category}|${visualName}`;
         // If a prompt with this visual name already exists, we skip the duplicate
         // Unless the new one comes from default files and the old one was custom
         // For simplicity, we just keep the first one we find (which are default files)
         if (!uniquePromptsMap.has(key)) {
             uniquePromptsMap.set(key, p);
         }
      }
      const finalPrompts = Array.from(uniquePromptsMap.values());

      setRawPrompts(finalPrompts);
      setPrompts(finalPrompts);
      if (onPromptsLoaded) onPromptsLoaded(finalPrompts);
    } catch (e) {
      console.error("Failed to load prompts via glob", e);
    } finally {
      setIsLoadingPrompts(false);
    }
  };

  useEffect(() => {
     let mappedPrompts = [...rawPrompts];
     if (settings?.isCustomPromptActive && settings?.customPrompts) {
         mappedPrompts = mappedPrompts.map(p => {
             if (settings.customPrompts![p.path]) {
                 return { ...p, content: settings.customPrompts![p.path] };
             }
             return p;
         });
     }
     setPrompts(mappedPrompts);
     if (onPromptsLoaded) {
       onPromptsLoaded(mappedPrompts);
     }
  }, [rawPrompts, settings?.isCustomPromptActive, settings?.customPrompts]);

  const handleStartEditPrompt = (path: string, content: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingPromptPath(path);
    setEditingContent(content);
    if (!expandedPrompts.includes(path)) {
      setExpandedPrompts(prev => [...prev, path]);
    }
  };

  const handleSavePrompt = (path: string) => {
      // 1. Update in rawPrompts
      const newPrompts = rawPrompts.map(p => 
          p.path === path ? { ...p, content: editingContent } : p
      );
      setRawPrompts(newPrompts);
      setPrompts(newPrompts);

      // 2. Update settings.customPrompts
      if (onUpdateSettings && settings) {
          onUpdateSettings({ 
              ...settings, 
              isCustomPromptActive: true, 
              customPrompts: { ...(settings.customPrompts || {}), [path]: editingContent } 
          });
      }
      setEditingPromptPath(null);
  };

  const handleAddPrompt = () => {
      const id = Date.now().toString();
      const newPath = `custom/prompt-baru-${id}.md`;
      const newPrompt: PromptFile = {
          name: `00-prompt-baru-${id}.md`,
          content: 'Isi prompt baru Anda di sini...',
          category: 'general',
          path: newPath
      };
      
      const newPrompts = [...rawPrompts, newPrompt];
      setRawPrompts(newPrompts);
      setPrompts(newPrompts);
      
      setExpandedPrompts([newPath]);
      setEditingPromptPath(newPath);
      setEditingContent(newPrompt.content);

      if (onUpdateSettings && settings) {
          onUpdateSettings({ 
              ...settings, 
              isCustomPromptActive: true, 
              customPrompts: { ...(settings.customPrompts || {}), [newPath]: newPrompt.content } 
          });
      }
  };

  const processPromptContent = (content: string) => {
    let processed = content;
    const engine = settings?.statistikEngine || 'SPSS';
    
    processed = processed.replace(/IBM SPSS/g, engine);
    processed = processed.replace(/\bSPSS\b/g, engine);
    processed = processed.replace(/software statistik [a-zA-Z]+/gi, `software statistik ${engine}`);
    
    return processed;
  };

  const handleCopy = (content: string, name: string) => {
    navigator.clipboard.writeText(processPromptContent(content));
    setCopiedId(name);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleInsert = (content: string, isSystemInstruction: boolean = false, promptName?: string, promptPath?: string, autoSend: boolean = false, suggestedFormat?: string) => {
    const finalContent = processPromptContent(content);
    
    let format = suggestedFormat || 'document';
    if (!suggestedFormat) {
      if (promptName?.toLowerCase().includes('statistik')) {
          format = 'statistik';
      } else if (promptName?.toLowerCase().includes('mindmap') || promptName?.toLowerCase().includes('kerangka')) {
          format = 'mindmap';
      } else if (promptName?.toLowerCase().includes('code')) {
          format = 'code';
      }
    }

    let systemInstructionContent: string | undefined;
    if (!isSystemInstruction) {
        const sysPrompt = prompts.find(p => p.name.includes('instruksi-sistem'));
        if (sysPrompt) {
            systemInstructionContent = processPromptContent(sysPrompt.content || '');
        }
    }

    if (onInsertPrompt) {
      if (promptPath && onTogglePromptCheck) {
        onTogglePromptCheck(promptPath, true);
      }
      onInsertPrompt(finalContent, isSystemInstruction, format, promptPath, autoSend, systemInstructionContent);
      onClose();
    } else {
      handleCopy(finalContent, promptName || 'clipboard');
    }
  };

  const handleExportPrompts = async () => {
    // Export rawPrompts so they include user's custom prompts and anything in settings.customPrompts
    const promptData = {
        format: 'prompt_koleksi',
        customPrompts: settings?.customPrompts || {},
        // Also export prompts from state to support newly added "pembuatan prompt sendiri"
        promptsState: prompts.map(p => ({ path: p.path, content: p.content, name: p.name, category: p.category }))
    };
    
    const encodedData = encodeAlinlabsData(promptData);
    const judulSingkat = (settings?.pertanyaanPenelitian || 'Koleksi').substring(0, 30);
    const filename = generateFileName('Prompt', judulSingkat, 'alinlabs');
    
    await downloadFileAs(filename, encodedData);
  };

  const handleImportPrompts = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const fileContent = event.target?.result as string;
            const data = decodeAlinlabsData(fileContent);
            
            if (data && data.format === 'prompt_koleksi') {
                if (onUpdateSettings && settings) {
                    onUpdateSettings({ 
                        ...settings, 
                        isCustomPromptActive: true, 
                        customPrompts: { ...settings.customPrompts, ...data.customPrompts } 
                    });
                }
                
                // If there are totally new prompts in the state
                if (data.promptsState && Array.isArray(data.promptsState)) {
                    const newPrompts = [...rawPrompts];
                    
                    data.promptsState.forEach((importedPrompt: any) => {
                        const existingIdx = newPrompts.findIndex(p => p.path === importedPrompt.path);
                        if (existingIdx >= 0) {
                             newPrompts[existingIdx].content = importedPrompt.content;
                        } else {
                             newPrompts.push({
                                 path: importedPrompt.path,
                                 name: importedPrompt.name,
                                 content: importedPrompt.content,
                                 category: importedPrompt.category || 'kualitatif'
                             });
                        }
                    });
                    
                    setRawPrompts(newPrompts);
                    setPrompts(newPrompts);
                }
                
                alert('Prompt berhasil diimpor!');
            } else {
                alert('Format file tidak valid untuk data prompt.');
            }
        } catch (err) {
            console.error('Failed to parse file', err);
            alert('Gagal membaca file impor.');
        }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const markdownComponents = {
        p({children}: any) {
            return <p className="mb-3 leading-relaxed">{children}</p>
        },
        a(props: any) {
            const {node, children, ...rest} = props;
            return (
                <a 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={`font-medium underline underline-offset-2 decoration-indigo-500/30 hover:decoration-indigo-500 transition-all ${
                        theme === 'dark' ? 'text-indigo-300 hover:text-indigo-200' : 'text-indigo-600 hover:text-indigo-700'
                    }`}
                    {...rest}
                >
                    {children}
                </a>
            )
        },
        ul({children}: any) {
            return <ul className="list-disc pl-5 my-2 space-y-1">{children}</ul>
        },
        ol({children}: any) {
            return <ol className="list-decimal pl-5 my-2 space-y-1">{children}</ol>
        },
        li({children}: any) {
            return <li className="pl-1">{children}</li>
        },
        h1({children}: any) {
            return <h1 className="text-xl font-semibold mt-4 mb-2 pb-2 border-b border-indigo-500/20">{children}</h1>
        },
        h2({children}: any) {
            return <h2 className="text-lg font-semibold mt-3 mb-2">{children}</h2>
        },
        h3({children}: any) {
            return <h3 className="font-semibold mt-2 mb-1">{children}</h3>
        },
        blockquote({children}: any) {
            return (
                <blockquote className={`border-l-4 pl-4 py-1 my-4 italic ${
                    theme === 'dark' ? 'border-indigo-500/50 text-slate-400 bg-white/5 rounded-r-lg' : 'border-indigo-500/50 text-slate-600 bg-[#FCFCFC] rounded-r-lg'
                }`}>
                    {children}
                </blockquote>
            )
        }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center pointer-events-none md:p-6">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-[#1c1c1e]/20 backdrop-blur-md pointer-events-auto"
            onClick={onClose}
          />
          
          {/* Modal Panel */}
          <motion.div
            initial={{ opacity: 0, y: "100%", scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: "100%", scale: 0.98 }}
            transition={{ type: 'spring', damping: 32, stiffness: 350, mass: 0.9 }}
            className={`pointer-events-auto relative w-full max-w-4xl max-h-[85vh] md:max-h-[90vh] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)] flex flex-col transform overflow-hidden rounded-t-[2rem] md:rounded-[2rem] border-t md:border ${
              theme === 'dark' 
                ? 'bg-[#1c1c1e] border-white/5 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)]' 
                : 'bg-white border-slate-100/60'
            }`}
          >
            {/* Show handle bar ONLY mobile */}
            <div className="md:hidden w-full flex justify-center py-2.5 flex-shrink-0 absolute top-0 inset-x-0 z-10 pointer-events-none">
               <div className="w-12 h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-700/80"></div>
            </div>

            {/* Header / Tabs */}
            <div className={`p-4 pt-7 md:pt-5 border-b flex flex-col gap-3 flex-shrink-0 ${theme === 'dark' ? 'border-white/5 bg-[#1c1c1e]/40 backdrop-blur-md' : 'border-slate-50/80 bg-white/50 backdrop-blur-md'}`}>
              <div className="flex justify-between items-center px-1">
                 <div className="flex items-center gap-3">
                     <button onClick={onClose} className="p-1.5 -ml-1 rounded-full transition-all duration-300 md:hidden flex-shrink-0">
                        <ArrowLeft size={20} strokeWidth={1.25} className={theme === 'dark' ? 'text-slate-400' : 'text-slate-600'} />
                     </button>
                     <h2 className={`text-[17px] font-semibold tracking-wide leading-tight flex items-center gap-2 ${theme === 'dark' ? 'text-slate-100' : 'text-slate-800'}`}>
                         <FileText size={20} strokeWidth={1.25} className={`hidden md:block ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`} />
                         <span className="md:hidden">Prompt</span>
                         <span className="hidden md:inline">Data Prompt</span>
                     </h2>
                 </div>
                 
                 <div className="flex items-center gap-1.5 md:gap-2">
                       <input
                         type="file"
                         accept=".alinlabs"
                         className="hidden"
                         id="import-prompt-data"
                         onChange={handleImportPrompts}
                       />
                       <button
                         type="button"
                         onClick={() => document.getElementById('import-prompt-data')?.click()}
                         className={`p-2 lg:px-3 lg:py-2 md:p-2.5 rounded-xl text-[10px] md:text-[11px] font-semibold tracking-wide transition-all duration-300 border flex items-center justify-center gap-1.5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ${
                           theme === 'dark'
                             ? 'border-white/5/50 bg-[#2c2c2e]/80 text-slate-300 hover:bg-slate-700 hover:scale-[1.02]'
                             : 'border-slate-100/80/60 bg-white text-slate-600 hover:bg-[#FCFCFC] hover:shadow-[0_4px_15px_rgba(0,0,0,0.03)] hover:scale-[1.02]'
                         }`}
                         title="Import koleksi prompt"
                       >
                         <Upload size={16} strokeWidth={1.5} />
                         <span className="hidden md:inline">Import</span>
                       </button>
                        <button
                         type="button"
                         onClick={handleExportPrompts}
                         className={`p-2 lg:px-3 lg:py-2 md:p-2.5 rounded-xl text-[10px] md:text-[11px] font-semibold tracking-wide transition-all duration-300 border flex items-center justify-center gap-1.5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ${
                           theme === 'dark'
                             ? 'border-white/5/50 bg-[#2c2c2e]/80 text-slate-300 hover:bg-slate-700 hover:scale-[1.02]'
                             : 'border-slate-100/80/60 bg-white text-slate-600 hover:bg-[#FCFCFC] hover:shadow-[0_4px_15px_rgba(0,0,0,0.03)] hover:scale-[1.02]'
                         }`}
                         title="Export koleksi prompt"
                       >
                         <Download size={16} strokeWidth={1.5} />
                         <span className="hidden md:inline">Export</span>
                       </button>
                       <button
                         type="button"
                         onClick={handleAddPrompt}
                         className={`p-2 lg:px-3 lg:py-2 md:p-2.5 rounded-xl text-[10px] md:text-[11px] font-semibold tracking-wide transition-all duration-300 border flex items-center justify-center gap-1.5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ${
                           theme === 'dark'
                             ? 'border-white/5/50 bg-[#2c2c2e]/80 text-slate-300 hover:bg-slate-700 hover:scale-[1.02]'
                             : 'border-slate-100/80/60 bg-white text-slate-600 hover:bg-[#FCFCFC] hover:shadow-[0_4px_15px_rgba(0,0,0,0.03)] hover:scale-[1.02]'
                         }`}
                         title="Tambah Prompt"
                       >
                         <Plus size={16} strokeWidth={1.5} />
                         <span className="hidden md:inline">Tambah</span>
                       </button>
                       <button
                         type="button"
                         onClick={() => setShowConfirmReset(true)}
                         className={`p-2 lg:px-3 lg:py-2 md:p-2.5 rounded-xl text-[10px] md:text-[11px] font-semibold tracking-wide transition-all duration-300 border flex items-center justify-center gap-1.5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ${
                           theme === 'dark'
                             ? 'border-white/5/50 bg-[#2c2c2e]/80 text-slate-300 hover:bg-slate-700 hover:scale-[1.02]'
                             : 'border-slate-100/80/60 bg-white text-slate-600 hover:bg-[#FCFCFC] hover:shadow-[0_4px_15px_rgba(0,0,0,0.03)] hover:scale-[1.02]'
                         }`}
                         title="Sync ulang dengan prompt default"
                       >
                         <RefreshCcw size={16} strokeWidth={1.5} />
                         <span className="hidden md:inline">Sync</span>
                       </button>
                    </div>
                    <button 
                    onClick={onClose}
                    className={`hidden md:block ml-1 p-2 rounded-full transition-all duration-300 shrink-0 ${
                      theme === 'dark' ? 'text-slate-400 hover:bg-[#2c2c2e] hover:text-white hover:scale-[1.02]' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 hover:scale-[1.02]'
                    }`}
                  >
                    <X size={20} strokeWidth={1.25} />
                  </button>
                 </div>
              
              <div className="px-1 mt-1">
                <input 
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari prompt..."
                  className={`w-full px-4 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 transition-all duration-300 ${
                    theme === 'dark' 
                      ? 'bg-[#2c2c2e]/80 border-white/5 text-white placeholder-slate-300 focus:ring-indigo-500/50 focus:border-indigo-500' 
                      : 'bg-white border-slate-100/80/60 text-slate-800 placeholder-slate-300 focus:ring-indigo-400/50 focus:border-indigo-300 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] focus:shadow-[0_4px_20px_rgb(0,0,0,0.03)]'
                  }`}
                />
              </div>
            </div>

            <div className={`flex-1 overflow-y-auto p-4 scrollbar-hide relative ${theme === 'dark' ? 'bg-transparent' : 'bg-white'}`}>
              <AnimatePresence mode="wait">
                {(activeTab === 'general') && (
                  <motion.div 
                    key={activeTab}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-4 h-full flex flex-col"
                  >
                    <div className="flex-1 overflow-y-auto space-y-3 pb-4">
                      {isLoadingPrompts ? (
                         // Skeleton loading
                         Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className={`h-14 rounded-xl border animate-pulse ${theme === 'dark' ? 'bg-[#2c2c2e]/50 border-white/5' : 'bg-slate-100 border-slate-100/80'}`}></div>
                         ))
                      ) : (
                        <>
                          {groupedActivePrompts.map((group) => (
                            <React.Fragment key={`${group.group}-${group.startIndex}`}>
                              <div className={`mt-6 mb-2 px-2 flex items-center justify-between`}>
                                <h4 className={`text-[12.5px] font-medium tracking-wide ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                  {group.group}
                                </h4>
                                <div className={`h-[1px] flex-1 ml-4 ${theme === 'dark' ? 'bg-white/5' : 'bg-slate-100'}`}></div>
                              </div>
                              {group.items.map((prompt, indexInGroup) => {
                                const idx = group.startIndex + indexInGroup;
                                const isExpanded = expandedPrompts.includes(prompt.path);
                                return (
                                  <motion.div 
                                    key={prompt.path}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: indexInGroup * 0.05 }}
                                    className={`rounded-xl border overflow-hidden transition-all duration-300 ${
                                      isExpanded ? (theme === 'dark' ? 'border-indigo-500/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] shadow-indigo-500/10' : 'border-indigo-300 shadow-[0_8px_30px_rgb(0,0,0,0.04)] shadow-indigo-500/5') : (theme === 'dark' ? 'bg-[#2c2c2e]/50 border-white/5 hover:border-white/10' : 'bg-white border-slate-100/80 hover:border-slate-300')
                                    }`}
                                  >
                            <div 
                              className={`flex items-center justify-between p-3.5 cursor-pointer transition-colors ${isExpanded ? (theme === 'dark' ? 'bg-white/5' : 'bg-[#F9FBFF]') : 'hover:bg-[#F9FBFF] dark:hover:bg-white/5'}`}
                              onClick={() => togglePrompt(prompt.path)}
                            >
                              <div className="flex items-center gap-2.5 overflow-hidden flex-1">
                                {!!checkedPrompts[prompt.path] && (
                                  <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (onTogglePromptCheck) onTogglePromptCheck(prompt.path, false);
                                    }}
                                    className="flex-shrink-0 mr-0.5 text-emerald-500 hover:text-emerald-600 transition-colors cursor-pointer outline-none"
                                    title="Telah digunakan. Klik untuk batal."
                                  >
                                    <CheckCircle2 size={18} />
                                  </button>
                                )}
                                {isExpanded ? (
                                  <ChevronDown size={18} className={theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'} />
                                ) : (
                                  <ChevronRight size={18} className={theme === 'dark' ? 'text-slate-400' : 'text-slate-400'} />
                                )}
                                <h3 className={`text-[13.5px] font-medium truncate pr-4 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                                  <HighlightText text={formatPromptName(prompt.name)} highlight={searchQuery} />
                                </h3>
                              </div>
                              <div className="flex items-center gap-1.5 opacity-100 bg-transparent">
                                <button
                                  onClick={(e) => handleStartEditPrompt(prompt.path, prompt.content, e)}
                                  className={`p-1.5 rounded-lg transition-colors flex-shrink-0 ${
                                    theme === 'dark' 
                                      ? 'hover:bg-white/10 text-slate-400 hover:text-slate-300' 
                                      : 'hover:bg-slate-100 text-slate-400 hover:text-slate-600'
                                  }`}
                                  title="Edit Prompt"
                                >
                                  <Edit2 size={16} />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCopy(prompt.content, prompt.path);
                                  }}
                                  className={`p-1.5 rounded-lg transition-colors flex-shrink-0 ${
                                    theme === 'dark' 
                                      ? 'hover:bg-white/10 text-slate-400 hover:text-slate-300' 
                                      : 'hover:bg-slate-100 text-slate-400 hover:text-slate-600'
                                  }`}
                                  title="Salin"
                                >
                                  {copiedId === prompt.path ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const isSystemInstruction = prompt.name.includes('instruksi-sistem');
                                    handleInsert(prompt.content, isSystemInstruction, prompt.name, prompt.path, false, prompt.suggestedFormat);
                                  }}
                                  className={`p-1.5 rounded-lg transition-colors flex-shrink-0 ${
                                    theme === 'dark' 
                                      ? 'hover:bg-white/10 text-slate-400 hover:text-slate-300' 
                                      : 'hover:bg-slate-100 text-slate-400 hover:text-slate-600'
                                  }`}
                                  title="Gunakan Prompt"
                                >
                                  <CornerDownLeft size={16} />
                                </button>
                              </div>
                            </div>
                            <AnimatePresence initial={false}>
                              {isExpanded && (
                                <motion.div 
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden"
                                >
                                    <div className={`p-4 border-t ${theme === 'dark' ? 'border-white/5 bg-[#1c1c1e]/50' : 'border-slate-100 bg-[#FCFCFC]'}`}>
                                    {editingPromptPath === prompt.path ? (
                                      <div className="flex flex-col gap-3">
                                        <textarea
                                          value={editingContent}
                                          onChange={(e) => setEditingContent(e.target.value)}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                              e.preventDefault();
                                              const isSystemInstruction = prompt.name.includes('instruksi-sistem');
                                              handleSavePrompt(prompt.path);
                                              handleInsert(editingContent, isSystemInstruction, prompt.name, prompt.path, false, prompt.suggestedFormat);
                                            }
                                          }}
                                          className={`w-full min-h-[150px] p-3 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                                            theme === 'dark' 
                                            ? 'bg-[#0f172a] text-slate-200 border border-white/5 placeholder:text-slate-500' 
                                            : 'bg-white text-slate-800 border border-slate-100/80 placeholder:text-slate-400'
                                          }`}
                                          placeholder="Tulis instruksi prompt di sini..."
                                        />
                                        <div className="flex justify-end gap-2">
                                          <button
                                              onClick={() => setEditingPromptPath(null)}
                                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${theme === 'dark' ? 'bg-slate-700 text-slate-300' : 'bg-slate-200 text-slate-700'}`}
                                          >
                                              Batal
                                          </button>
                                          <button
                                              onClick={() => handleSavePrompt(prompt.path)}
                                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${theme === 'dark' ? 'bg-indigo-600 text-white' : 'bg-indigo-500 text-white'}`}
                                          >
                                              Simpan
                                          </button>
                                        </div>
                                      </div>
                                    ) : (
                                      <>
                                      <div className={`text-xs overflow-x-auto whitespace-pre-wrap prose prose-sm max-w-none ${
                                          theme === 'dark' ? 'prose-invert text-slate-300' : 'text-slate-600'
                                      }`}>
                                          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                                          {processPromptContent(prompt.content)}
                                          </ReactMarkdown>
                                      </div>
                                      </>
                                    )}
                                    </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        );
                              })}
                            </React.Fragment>
                          ))}
                        </>
                      )}
                      
                      {!isLoadingPrompts && prompts.filter(p => p.category === activeTab).length === 0 && (
                        <div className={`text-center text-sm py-10 flex-col flex items-center justify-center h-full ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                          Daftar prompt kosong.
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}

      {/* Custom Confirmation Modal for Reset */}
      {showConfirmReset && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#1c1c1e]/30 backdrop-blur-md"
            onClick={() => setShowConfirmReset(false)}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.98, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 20 }}
            className={`relative w-full max-w-sm rounded-[1.25rem] shadow-xl overflow-hidden ${
              theme === 'dark' ? 'bg-[#1c1c1e] border border-white/5' : 'bg-white border border-slate-100/80'
            }`}
          >
            <div className="p-6 relative z-10">
              <h3 className={`text-lg font-semibold mb-2 flex items-center gap-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                 <RefreshCcw size={18} className="text-indigo-500" /> Reset Prompt
              </h3>
              <p className={`text-sm mb-6 leading-relaxed ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                Apakah anda akan mengembalikan prompt ke default? Data cache prompt sesi ini akan dihapus dan prompt akan dimuat ulang dari memori internal aplikasi.
              </p>
              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setShowConfirmReset(false)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    theme === 'dark' ? 'text-slate-300 hover:bg-[#2c2c2e]' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Batal
                </button>
                <button
                  onClick={() => {
                    setShowConfirmReset(false);
                    if (onUpdateSettings && settings) {
                      onUpdateSettings({ ...settings, customPrompts: {}, isCustomPromptActive: false });
                    }
                    loadPrompts(true);
                  }}
                  className={`px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-[0_2px_10px_rgb(0,0,0,0.02)]`}
                >
                  Ya
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
