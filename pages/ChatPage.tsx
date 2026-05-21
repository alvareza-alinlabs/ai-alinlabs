import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Preview } from '../components/detail/Preview';
import { SkripsiDetail } from '../components/detail/SkripsiDetail';
import { CodeDetail } from '../components/detail/CodeDetail';
import { MindMapDetail } from '../components/detail/MindMapDetail';
import { Statistik } from '../components/detail/Statistik';
import { StatistikFormSidebar } from '../components/StatistikFormSidebar';
import { ContextFormSidebar } from '../components/ContextFormSidebar';
import { VoiceOverlay } from '../components/VoiceOverlay';
import { SidebarNotes } from '../components/SidebarNotes';
import { ChatHeader } from '../components/chat/ChatHeader';
import { SettingsOverlay } from '../components/SettingsOverlay';
import { MessageList } from '../components/chat/MessageList';
import { ChatInputArea } from '../components/chat/ChatInputArea';
import { Paperclip } from 'lucide-react';
import { decodeAlinlabsData } from '../lib/utils';
import { storage } from '../lib/storage';
import { useChatLogic, Attachment } from '../hooks/useChatLogic';
import { ChatSession, Message, OutputFormat, PromptFile } from '../types';
import { AuthModal } from '../components/AuthModal';
import { extractTextFromFile } from '../services/fileParserService';
import { optimizePrompt, summarizeAttachment } from '../services/geminiService';

export default function ChatPage() {
  const {
    sessions,
    setSessions,
    activeSessionId,
    setActiveSessionId,
    activeSession,
    activeModel,
    isFreshSession,
    isLoading,
    setIsLoading,
    updateSessionById,
    updateActiveSession,
    handleUpdateSettings,
    processAIResponse,
    handleStopGeneration,
    handleEditAndResend,
    handleDeleteMessage,
    handleUpdateMessageContent,
    handleUpdateSkripsiFinal,
    handleNewChat,
    handleDeleteSession,
    handleRenameSession
  } = useChatLogic();

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('ailab_theme_v2') as 'dark' | 'light') || 'dark';
  });

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false); 
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsViewOpen, setIsSettingsViewOpen] = useState(false);
  const returnToSettingsFromStatistikRef = useRef(false);
  const [previewMessageId, setPreviewMessageId] = useState<string | null>(null);
  const [previewCodeId, setPreviewCodeId] = useState<string | null>(null); 
  const [previewStatistikId, setPreviewStatistikId] = useState<string | null>(null);
  const [previewMindMapId, setPreviewMindMapId] = useState<string | null>(null);
  const [isStatistikSidebarOpen, setIsStatistikSidebarOpen] = useState(false);
  const [isContextSidebarOpen, setIsContextSidebarOpen] = useState(false);
  const [isNotesSidebarOpen, setIsNotesSidebarOpen] = useState(false);
  const [showSkripsiFinal, setShowSkripsiFinal] = useState(false);
  
  const [availablePrompts, setAvailablePrompts] = useState<PromptFile[]>([]);
  const [checkedPrompts, setCheckedPrompts] = useState<Record<string, boolean>>({});
  const [insertedPromptPath, setInsertedPromptPath] = useState<string | null>(null);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [inputRows, setInputRows] = useState(1);
  const [isScrolledUp, setIsScrolledUp] = useState(false);

  const [authMode, setAuthMode] = useState<'locked' | 'authenticated' | 'demo'>(() => {
    return (localStorage.getItem('alinlabs_auth_mode') as 'locked' | 'authenticated' | 'demo') || 'locked';
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const requireAuth = (action: () => void, allowDemo: boolean = true) => {
    if (authMode === 'authenticated' || (allowDemo && authMode === 'demo')) {
      action();
    } else {
      setPendingAction(() => action);
      setShowAuthModal(true);
    }
  };

  const handleAuthSuccess = (mode: 'authenticated' | 'demo') => {
    setAuthMode(mode);
    localStorage.setItem('alinlabs_auth_mode', mode);
    setShowAuthModal(false);
    
    // Do NOT execute pending action, just confirm mode
    setPendingAction(null);

    // If authenticated, reset demo prompts
    if (mode === 'authenticated') {
      localStorage.removeItem('ailab_demo_prompts_used');
    }

    // If demo mode, clear any existing text in the input
    if (mode === 'demo') {
      setInputValue('');
      if (inputRef.current) {
        inputRef.current.style.height = 'auto';
        setInputRows(1);
      }
    }
  };

  const handleAuthClose = () => {
    setShowAuthModal(false);
    setPendingAction(null);
  };

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleScroll = () => {
    if (messagesContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 20;
      setIsScrolledUp(!isAtBottom);
    }
  };

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    storage.setItem('ailab_theme_v2', theme, 0); 
  }, [theme]);

  useEffect(() => {
    const handleOpenStatistik = () => {
       setIsStatistikSidebarOpen(true);
       setIsSettingsViewOpen(false);
       returnToSettingsFromStatistikRef.current = true;
    };
    const handleCloseStatistik = () => {
       setIsStatistikSidebarOpen(false);
       if (returnToSettingsFromStatistikRef.current) {
          setIsSettingsViewOpen(true);
          returnToSettingsFromStatistikRef.current = false;
       }
    };
    const handleOpenContext = () => setIsContextSidebarOpen(true);
    const handleCloseContext = () => setIsContextSidebarOpen(false);
    const handleOpenNotes = () => setIsNotesSidebarOpen(true);
    const handleCloseNotes = () => setIsNotesSidebarOpen(false);
    
    window.addEventListener('open-statistik-sidebar', handleOpenStatistik);
    window.addEventListener('close-statistik-sidebar', handleCloseStatistik);
    window.addEventListener('open-context-sidebar', handleOpenContext);
    window.addEventListener('close-context-sidebar', handleCloseContext);
    window.addEventListener('open-notes-sidebar', handleOpenNotes);
    window.addEventListener('close-notes-sidebar', handleCloseNotes);
    return () => {
        window.removeEventListener('open-statistik-sidebar', handleOpenStatistik);
        window.removeEventListener('close-statistik-sidebar', handleCloseStatistik);
        window.removeEventListener('open-context-sidebar', handleOpenContext);
        window.removeEventListener('close-context-sidebar', handleCloseContext);
        window.removeEventListener('open-notes-sidebar', handleOpenNotes);
        window.removeEventListener('close-notes-sidebar', handleCloseNotes);
    };
  }, []);

  useEffect(() => {
    if (inputValue === '' && inputRef.current) {
        inputRef.current.style.height = 'auto';
        setInputRows(1);
    }
    storage.setItem('chat_input_draft', inputValue, 300);
  }, [inputValue]);

  useEffect(() => {
    const hydrateV2 = async () => {
      const savedDraft = await storage.getItem<string>('chat_input_draft');
      if (savedDraft) {
        setInputValue(savedDraft);
      }
    };
    hydrateV2();
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleImportDataWrapper = (file: File, targetSessionId?: string) => {
    requireAuth(() => {
      handleImportData(file, targetSessionId);
    });
  };

  const handleImportData = (file: File, targetSessionId?: string) => {
    const reader = new FileReader();
    reader.onload = (e) => {
       try {
         const fileContent = e.target?.result as string;
         const data = (file.name.endsWith('.alinlabs') || file.name.endsWith('.json')) 
            ? decodeAlinlabsData(fileContent)
            : JSON.parse(fileContent);
            
         if (data && data.type === 'session' && data.session) {
            const importedSession = data.session as ChatSession;
            
            if (importedSession.updatedAt) importedSession.updatedAt = new Date(importedSession.updatedAt);
            if (importedSession.messages) {
              importedSession.messages = importedSession.messages.map(m => ({
                ...m,
                timestamp: new Date(m.timestamp)
              }));
            }

            if (targetSessionId) {
               updateSessionById(targetSessionId, session => ({
                  ...session,
                  title: importedSession.title || session.title,
                  messages: importedSession.messages,
                  settings: importedSession.settings,
                  updatedAt: importedSession.updatedAt || new Date()
               }));
               setActiveSessionId(targetSessionId);
            } else {
               const existingIdx = sessions.findIndex(s => s.id === importedSession.id);
               if (existingIdx >= 0) {
                   importedSession.id = `imported-${Date.now()}`;
               }
               setSessions(prev => [importedSession, ...prev]);
               setActiveSessionId(importedSession.id);
            }
            setIsSidebarOpen(false);
         } else if (data && data.format && data.content) {
            const newMessage: Message = {
               id: Date.now().toString(),
               role: 'model',
               text: data.content,
               timestamp: new Date(),
               format: data.format,
               isStreaming: false,
               isAborted: false,
               image: data.image || undefined,
            };
            
            const userPrompt: Message = {
               id: (Date.now() - 1).toString(),
               role: 'user',
               text: `Import data ${data.format}`,
               timestamp: new Date(),
            }

            const updater = (session: ChatSession) => ({
                ...session,
                settings: {
                   ...session.settings,
                   outputFormat: data.format as OutputFormat
                },
                messages: [...session.messages.filter(m => m.id !== 'init'), userPrompt, newMessage]
            });

            if (targetSessionId) {
                updateSessionById(targetSessionId, updater);
                setActiveSessionId(targetSessionId);
            } else {
                updateActiveSession(updater);
            }
            
            setIsSidebarOpen(false);
         } else {
            alert("Format file tidak valid atau rusak.");
         }
       } catch (err) {
         console.error("Error parsing file:", err);
         alert("Gagal membaca file import.");
       }
    };
    reader.readAsText(file);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement> | DragEvent) => {
     let fileObj: File | null = null;
     if ('dataTransfer' in e) {
         fileObj = e.dataTransfer?.files[0] || null;
     } else {
         const target = e.target as HTMLInputElement;
         fileObj = target.files?.[0] || null;
     }

     if (!fileObj) return;

     requireAuth(() => {
       setIsUploadingAttachment(true);
       const file = fileObj!;
       
       try {
           const isImage = file.type.startsWith('image/');
           
           const reader = new FileReader();
           reader.onload = (event) => {
               const result = event.target?.result as string;
               const base64Data = result.split(',')[1];
               
               setAttachment({
                   type: isImage ? 'image' : 'file',
                   data: base64Data,
                   mimeType: file.type || 'application/octet-stream',
                   name: file.name,
                   rawFile: file
               });
               setIsUploadingAttachment(false);
           };
           reader.onerror = () => {
               alert("Gagal membaca file.");
               setIsUploadingAttachment(false);
           };
           reader.readAsDataURL(file);
       } catch (error: any) {
           console.error("Error processing file attachment:", error);
           alert("Gagal memproses file.");
           setIsUploadingAttachment(false);
       } finally {
           if (fileInputRef.current) fileInputRef.current.value = '';
       }
     });
  };

  const onDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFileSelect(e.nativeEvent as unknown as DragEvent);
  };

  const removeAttachment = () => {
      setAttachment(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleOptimizePrompt = async () => {
    if (!inputValue.trim() || isOptimizing || isLoading) return;

    setIsOptimizing(true);
    try {
      const optimizedText = await optimizePrompt(inputValue);
      setInputValue(optimizedText);
      if (inputRef.current) {
        setTimeout(() => {
            inputRef.current!.style.height = 'auto';
            inputRef.current!.style.height = `${Math.min(inputRef.current!.scrollHeight, 200)}px`;
            setInputRows(inputValue.split('\n').length > 1 ? 2 : 1);
        }, 0);
      }
    } catch (error) {
      console.error("Failed to optimize", error);
    } finally {
      setIsOptimizing(false);
      inputRef.current?.focus();
    }
  };

  const handlePromptSelect = (text: string, type: OutputFormat) => {
    setInputValue(text);
    handleUpdateSettings({
        ...activeSession.settings,
        outputFormat: type
    });
    if (inputRef.current) {
        inputRef.current.focus();
        setTimeout(() => {
            if(inputRef.current) {
                inputRef.current.style.height = 'auto';
                inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 250)}px`;
                setInputRows(text.split('\n').length > 1 ? 2 : 1);
            }
        }, 0);
    }
  };



  const handleSendMessageWrapper = async (overrideInput?: string) => {
    requireAuth(() => {
      handleSendMessage(overrideInput);
    });
  };

  const handleSendMessage = async (overrideInput?: string) => {
    const overrideText = typeof overrideInput === 'string' ? overrideInput : undefined;
    const inputToUse = overrideText !== undefined ? overrideText : inputValue;
    if ((!inputToUse.trim() && !attachment) || isOptimizing || isLoading) return;
    
    let finalUserText = inputToUse.trim();
    let currentAttachmentToPass: Attachment | null | undefined = undefined;
    let fileSummary: string | undefined = undefined;

    if (attachment && attachment.type === 'file' && attachment.rawFile) {
        setIsOptimizing(true);
        try {
            const buffer = await attachment.rawFile.arrayBuffer();
            const extractedText = await extractTextFromFile(buffer, attachment.mimeType, attachment.name);
            
            if (!extractedText || extractedText.trim() === '') {
                throw new Error("Tidak ada teks yang dapat diekstrak dari file ini.");
            }

            const aiSummary = await summarizeAttachment(extractedText, attachment.name);
            fileSummary = aiSummary;
            
            finalUserText = `${finalUserText}\n\n[=== Konteks dari File Tambahan: ${attachment.name} ===]\n${aiSummary}\n[=== Akhir Konteks File ===]`.trim();
            
            currentAttachmentToPass = null; 
        } catch (error) {
            console.error("Error AI Tahap 1:", error);
            alert("Gagal memproses file dengan AI Tahap 1. Pesan dibatalkan.");
            setIsOptimizing(false);
            return;
        }
        setIsOptimizing(false);
    }

    const userText = inputToUse.trim();
    let sessionSettings = { ...activeSession.settings };

    // --- SMART ROUTING INTERCEPTION ---
    if (userText) {
       setIsOptimizing(true);
       try {
           const { analyzeAndRoutePrompt } = await import('../services/geminiService');
           const routingResult = await analyzeAndRoutePrompt(userText, attachment?.type);
           
           if (routingResult) {
              sessionSettings = {
                 ...sessionSettings,
                 outputFormat: routingResult.outputFormat,
                 modelId: routingResult.modelId
              };
              handleUpdateSettings(sessionSettings);
              finalUserText = routingResult.enhancedPrompt || finalUserText;
              
              if (fileSummary && finalUserText !== userText) {
                  // Re-append file summary if prompt was enhanced
                  finalUserText = `${finalUserText}\n\n[=== Konteks dari File Tambahan: ${attachment?.name} ===]\n${fileSummary}\n[=== Akhir Konteks File ===]`.trim();
              }
           }
       } catch (error) {
           console.error("Auto route failed:", error);
       }
       setIsOptimizing(false);
    }
    // ----------------------------------

    let matchedPromptPath = insertedPromptPath;
    if (!matchedPromptPath && userText) {
        const textLower = userText.toLowerCase().replace(/\s+/g, ' ');
        let bestMatch = null;
        let bestSimilarity = 0;
        
        for (const p of availablePrompts) {
           const pTextLower = p.content.toLowerCase().replace(/\s+/g, ' ');
           
           if (textLower.includes(pTextLower.substring(0, Math.min(pTextLower.length, 50))) || pTextLower.includes(textLower.substring(0, Math.min(textLower.length, 50)))) {
               const lengthRatio = Math.min(textLower.length, pTextLower.length) / Math.max(textLower.length, pTextLower.length);
               let overlapScore: number = 0;
               if (textLower.includes(pTextLower.substring(0, 100))) overlapScore = 1;
               else if (textLower.includes(pTextLower.substring(0, 50))) overlapScore = 0.8;
               else if (pTextLower.includes(textLower.substring(0, 50))) overlapScore = 0.5;
               
               const similarity = overlapScore * lengthRatio;
               if (similarity > bestSimilarity) {
                  bestSimilarity = similarity;
                  bestMatch = p;
               }
           }
        }
        if (bestMatch) {
            matchedPromptPath = bestMatch.path;
        }
    }
    
    if (matchedPromptPath) {
        setCheckedPrompts(prev => ({...prev, [matchedPromptPath!]: true}));
    }
    setInsertedPromptPath(null);

    const uiUserText = finalUserText.split('\n\n[=== Konteks dari File Tambahan:')[0]; // only show the prompt part in UI

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: uiUserText,
      timestamp: new Date(),
      format: 'text',
      promptPath: matchedPromptPath || undefined,
      image: attachment?.type === 'image' ? attachment.data : undefined,
      file: attachment?.type === 'file' ? {
          name: attachment.name,
          mimeType: fileSummary ? 'text/plain' : attachment.mimeType,
          data: fileSummary || attachment.data
      } : undefined
    };

    setInputValue('');
    setInputRows(1);
    if (inputRef.current) inputRef.current.style.height = 'auto';

    updateActiveSession(session => {
       const isFirstUserMessage = session.messages.length <= 1;
       const newTitle = isFirstUserMessage 
         ? (userText ? userText.slice(0, 30) : 'Analisis File/Gambar') + (userText.length > 30 ? '...' : '') 
         : session.title;
       return {
         ...session,
         title: newTitle,
         settings: sessionSettings, 
         messages: [...session.messages, userMessage],
         updatedAt: new Date()
       };
    });

    const currentMessages = activeSession.messages; 
    await processAIResponse(finalUserText, currentMessages, sessionSettings, currentAttachmentToPass); 
  };

  const lastSentPromptPath = useMemo(() => {
    if (!availablePrompts.length || !activeSession.messages.length) return null;
    const userMessages = activeSession.messages.filter((m) => m.role === 'user');
    for (let i = userMessages.length - 1; i >= 0; i--) {
       if (userMessages[i].promptPath) {
           return userMessages[i].promptPath!;
       }
    }
    const activeMetode = activeSession.settings.thesisMetode || 'kuantitatif';
    for (let i = userMessages.length - 1; i >= 0; i--) {
      const text = userMessages[i].text.toLowerCase().replace(/\s+/g, ' ');
      
      const findMatch = (prompts: typeof availablePrompts) => {
        let bestMatch = null;
        let bestSimilarity = 0;
        
        for (const p of prompts) {
           const pText = p.content.toLowerCase().replace(/\s+/g, ' ');
           
           // If exact prefix match (ignoring whitespace/case) or substantial inclusion
           if (text.includes(pText.substring(0, Math.min(pText.length, 50))) || pText.includes(text.substring(0, Math.min(text.length, 50)))) {
               // Calculate a rough similarity score to find the best match
               const lengthRatio = Math.min(text.length, pText.length) / Math.max(text.length, pText.length);
               let overlapScore: number = 0;
               if (text.includes(pText.substring(0, 100))) overlapScore = 1;
               else if (text.includes(pText.substring(0, 50))) overlapScore = 0.8;
               else if (pText.includes(text.substring(0, 50))) overlapScore = 0.5;
               
               const similarity = overlapScore * lengthRatio;
               if (similarity > bestSimilarity) {
                  bestSimilarity = similarity;
                  bestMatch = p;
               }
           }
        }
        return bestMatch?.path;
      };

      const matchCategory = findMatch(availablePrompts.filter(p => p.category === activeMetode));
      if (matchCategory) return matchCategory;
      
      const matchAny = findMatch(availablePrompts);
      if (matchAny) return matchAny;
    }
    return null;
  }, [activeSession.messages, availablePrompts, activeSession.settings.thesisMetode]);

  const nextPromptRecommendation = useMemo(() => {
    // Switch to active category
    const activeCategory = activeSession.settings.thesisMetode || 'kuantitatif';
    const activeCategoryPrompts = availablePrompts.filter(p => p.category === activeCategory);

    const isDemoMode = typeof window !== 'undefined' && window.localStorage.getItem('alinlabs_auth_mode') === 'demo';

    if (!lastSentPromptPath) {
       // If in demo mode and no prompt sent yet, recommend the first prompt of the active category
       if (isDemoMode && activeCategoryPrompts.length > 0) {
           return activeCategoryPrompts[0];
       }
       return null;
    }
    
    const lastSentPrompt = availablePrompts.find(p => p.path === lastSentPromptPath);
    if (!lastSentPrompt) {
       if (isDemoMode && activeCategoryPrompts.length > 0) return activeCategoryPrompts[0];
       return null;
    }
    
    const lastUserMessageIndex = activeSession.messages.map(m => m.role).lastIndexOf('user');
    const lastAiMessage = activeSession.messages.slice(lastUserMessageIndex + 1).find(m => m.role === 'model');
    
    if (lastAiMessage?.isAborted) {
        return lastSentPrompt;
    }
    
    // Find the next prompt based on the file numbering/order regardless of exact category match
    // since the prompt numbering gives the logical sequence.
    let currentIndexInActive = activeCategoryPrompts.findIndex(p => p.name === lastSentPrompt.name || p.path.split('/').pop()?.split('-')[0] === lastSentPrompt.path.split('/').pop()?.split('-')[0]);
    
    if (currentIndexInActive >= 0 && currentIndexInActive < activeCategoryPrompts.length - 1) {
        return activeCategoryPrompts[currentIndexInActive + 1];
    }
    
    const sameCategoryPrompts = availablePrompts.filter(p => p.category === lastSentPrompt.category);
    const currentIndex = sameCategoryPrompts.findIndex(p => p.path === lastSentPrompt.path);
    if (currentIndex >= 0 && currentIndex < sameCategoryPrompts.length - 1) {
        return sameCategoryPrompts[currentIndex + 1];
    }

    if (isDemoMode && activeCategoryPrompts.length > 0) {
        return activeCategoryPrompts[0];
    }

    return null;
  }, [availablePrompts, lastSentPromptPath, activeSession.messages, activeSession.settings.thesisMetode, theme]);

  const previewMessage = activeSession.messages.find(m => m.id === previewMessageId);
  const previewCodeMessage = activeSession.messages.find(m => m.id === previewCodeId);
  const previewStatistikMessage = activeSession.messages.find(m => m.id === previewStatistikId);
  const previewMindMapMessage = activeSession.messages.find(m => m.id === previewMindMapId);

  const previewContent = previewMessage ? previewMessage.text.replace(/<reasoning>[\s\S]*?<\/reasoning>/, '').trim() : '';
  const previewCodeContent = previewCodeMessage ? previewCodeMessage.text.replace(/<reasoning>[\s\S]*?<\/reasoning>/, '').trim() : '';
  const previewStatistikContent = previewStatistikMessage ? previewStatistikMessage.text.replace(/<reasoning>[\s\S]*?<\/reasoning>/, '').trim() : '';
  const previewMindMapContent = previewMindMapMessage ? previewMindMapMessage.text.replace(/<reasoning>[\s\S]*?<\/reasoning>/, '').trim() : '';

  return (
    <div 
        className={`flex h-screen w-full transition-colors duration-500 overflow-hidden ${
        theme === 'dark' ? 'bg-[#020617] text-slate-200' : 'bg-[#F9FBFF] text-slate-900'
        }`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
    >
      
      <VoiceOverlay isOpen={isVoiceMode} onClose={() => setIsVoiceMode(false)} theme={theme} />

      {isDragging && (
          <div className="fixed inset-0 z-[100] bg-indigo-500/20 backdrop-blur-sm border-4 border-indigo-500 border-dashed m-4 rounded-3xl flex items-center justify-center pointer-events-none">
              <div className="bg-indigo-600 text-white px-8 py-4 rounded-xl shadow-2xl flex flex-col items-center animate-bounce">
                  <Paperclip size={48} />
                  <span className="font-bold text-lg mt-2">Lepaskan File Disini</span>
              </div>
          </div>
      )}



      <Sidebar 
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={setActiveSessionId}
        onNewChat={() => {
            handleNewChat();
            setIsSettingsViewOpen(false);
            if (window.innerWidth < 768) setIsSidebarOpen(false);
            setAttachment(null);
        }}
        onDeleteSession={handleDeleteSession}
        isOpen={isSidebarOpen}
        onCloseMobile={() => setIsSidebarOpen(false)}
        theme={theme}
        toggleTheme={toggleTheme}
        isCollapsed={isSidebarCollapsed}
        toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        onOpenNotes={() => setIsNotesSidebarOpen(prev => !prev)}
        onImportData={handleImportDataWrapper}
        onShowSkripsiFinal={() => setShowSkripsiFinal(true)}
        onRenameSession={handleRenameSession}
        availablePrompts={availablePrompts}
        onRequireAuth={requireAuth}
        onOpenContext={(id) => {
            if (id !== activeSessionId) setActiveSessionId(id);
            setIsContextSidebarOpen(true);
        }}
        onOpenMessageDetail={(sessionId, messageId, format) => {
           if (sessionId !== activeSessionId) setActiveSessionId(sessionId);
           if (format === 'document') setPreviewMessageId(messageId);
           else if (format === 'code') setPreviewCodeId(messageId);
           else if (format === 'statistik') setPreviewStatistikId(messageId);
           else if (format === 'mindmap') setPreviewMindMapId(messageId);
        }}
      />

      <StatistikFormSidebar
        isOpen={isStatistikSidebarOpen}
        onClose={() => {
           setIsStatistikSidebarOpen(false);
           if (returnToSettingsFromStatistikRef.current) {
              setIsSettingsViewOpen(true);
              returnToSettingsFromStatistikRef.current = false;
           }
        }}
        settings={activeSession.settings}
        onUpdateSettings={handleUpdateSettings}
        theme={theme}
      />

      <ContextFormSidebar
        isOpen={isContextSidebarOpen}
        onClose={() => setIsContextSidebarOpen(false)}
        settings={activeSession.settings}
        onUpdateSettings={handleUpdateSettings}
        theme={theme}
        authMode={authMode}
      />

      <SettingsOverlay
        isOpen={isSettingsViewOpen}
        onClose={() => setIsSettingsViewOpen(false)}
        settings={activeSession.settings}
        onUpdateSettings={handleUpdateSettings}
        theme={theme}
      />

      <main className="flex-1 flex flex-col relative z-10 min-w-0">
        
        <ChatHeader 
            setIsSidebarOpen={setIsSidebarOpen} 
            isChatEmpty={isFreshSession}
            onOpenSettings={() => setIsSettingsViewOpen(true)}
            onOpenNotes={() => setIsNotesSidebarOpen(prev => !prev)}
        />
        
        <MessageList 
            activeSession={activeSession}
            isFreshSession={isFreshSession}
            theme={theme}
            authMode={authMode}
            isLoading={isLoading}
            messagesContainerRef={messagesContainerRef}
            handleScroll={handleScroll}
            handlePromptSelect={handlePromptSelect}
            setPreviewMessageId={setPreviewMessageId}
            setPreviewCodeId={setPreviewCodeId}
            setPreviewStatistikId={setPreviewStatistikId}
            setPreviewMindMapId={setPreviewMindMapId}
            handleEditAndResend={handleEditAndResend}
            handleDeleteMessage={handleDeleteMessage}
            autoScrollEnabled={!isScrolledUp}
        />

        <ChatInputArea 
            theme={theme}
            authMode={authMode}
            inputValue={inputValue}
            setInputValue={setInputValue}
            inputRows={inputRows}
            setInputRows={setInputRows}
            attachment={attachment}
            isUploadingAttachment={isUploadingAttachment}
            isLoading={isLoading}
            isOptimizing={isOptimizing}
            activeModelName={activeModel.name}
            nextPromptRecommendation={nextPromptRecommendation}
            lastSentPromptPath={lastSentPromptPath}
            settings={activeSession.settings}
            handleUpdateSettings={handleUpdateSettings}
            setInsertedPromptPath={setInsertedPromptPath}
            handleSendMessage={handleSendMessageWrapper}
            handleStopGeneration={handleStopGeneration}
            handleOptimizePrompt={handleOptimizePrompt}
            setIsSettingsViewOpen={setIsSettingsViewOpen}
            isSettingsViewOpen={isSettingsViewOpen}
            setIsSidebarOpen={setIsSidebarOpen}
            setIsNotesSidebarOpen={setIsNotesSidebarOpen}
            isNotesSidebarOpen={isNotesSidebarOpen}
            fileInputRef={fileInputRef}
            handleFileSelect={handleFileSelect}
            removeAttachment={removeAttachment}
            setIsVoiceMode={setIsVoiceMode}
            inputRef={inputRef}
        />

      </main>

      {/* Detail Modals */}
      {previewMessageId && previewContent && (
        <Preview 
          content={previewContent} 
          onClose={() => setPreviewMessageId(null)} 
          theme={theme}
          googleDocsLink={activeSession.settings.googleDocsLink}
          onUpdateContent={(newText) => handleUpdateMessageContent(previewMessageId, newText)}
        />
      )}

      {previewCodeId && previewCodeContent && (
        <CodeDetail 
          content={previewCodeContent}
          onClose={() => setPreviewCodeId(null)}
          theme={theme}
          onUpdateContent={(newText) => handleUpdateMessageContent(previewCodeId, newText)}
        />
      )}

      {previewMindMapId && previewMindMapContent && (
        <MindMapDetail 
          content={previewMindMapContent}
          onClose={() => setPreviewMindMapId(null)}
          theme={theme}
          onUpdateContent={(newText) => handleUpdateMessageContent(previewMindMapId, newText)}
        />
      )}

      {previewStatistikId && previewStatistikContent && (
        <Statistik 
          content={previewStatistikContent}
          engine={activeSession.settings.statistikEngine || 'SPSS'}
          onClose={() => setPreviewStatistikId(null)}
          theme={theme}
          onUpdateContent={(newText) => handleUpdateMessageContent(previewStatistikId, newText)}
        />
      )}

      {showSkripsiFinal && (
        <SkripsiDetail 
          documents={activeSession.messages.filter(m => m.role === 'model' && m.format === 'document' && !m.isError && m.text.trim()).map(m => m.text.replace(/<reasoning>[\s\S]*?<\/reasoning>/, '').trim())}
          onClose={() => setShowSkripsiFinal(false)}
          theme={theme}
          googleDocsLink={activeSession.settings.googleDocsLink}
          onUpdateContent={handleUpdateSkripsiFinal}
        />
      )}

      <SidebarNotes 
        key={authMode}
        isOpen={isNotesSidebarOpen}
        onClose={() => setIsNotesSidebarOpen(false)}
        theme={theme} 
        settings={activeSession?.settings}
        onUpdateSettings={handleUpdateSettings}
        onPromptsLoaded={setAvailablePrompts}
        checkedPrompts={checkedPrompts}
        onTogglePromptCheck={(path, isChecked) => setCheckedPrompts(prev => ({...prev, [path]: isChecked}))}
        onInsertPrompt={(content, isSystemInstruction, suggestedFormat, promptPath, autoSend, systemInstructionContent) => {
          if (promptPath) setInsertedPromptPath(promptPath);
          
          let nextSettings = activeSession.settings;
          let settingsUpdated = false;
          
          if (isSystemInstruction) {
            nextSettings = {
              ...nextSettings,
              customInstruction: content
            };
            settingsUpdated = true;
          } else {
            if (systemInstructionContent) {
                nextSettings = {
                    ...nextSettings,
                    customInstruction: systemInstructionContent
                };
                settingsUpdated = true;
            }
            if (suggestedFormat) {
                nextSettings = {
                    ...nextSettings,
                    outputFormat: suggestedFormat as OutputFormat
                };
                settingsUpdated = true;
            }
          }
          
          if (settingsUpdated) {
              handleUpdateSettings(nextSettings);
          }

          if (!isSystemInstruction) {
              setInputValue(content);
          }
          
          setIsNotesSidebarOpen(false);

          if (autoSend && !isSystemInstruction) {
              setTimeout(() => {
                  handleSendMessageWrapper(content);
              }, 100);
          } else {
              if (inputRef.current) {
                inputRef.current.focus();
                setTimeout(() => {
                    if (inputRef.current) {
                        inputRef.current.style.height = 'auto';
                        const newHeight = Math.min(inputRef.current.scrollHeight, 250);
                        inputRef.current.style.height = `${newHeight}px`;
                        const isMultiline = inputRef.current.scrollHeight > 50 || content.includes('\n');
                        setInputRows(isMultiline ? 2 : 1);
                        inputRef.current.scrollTop = inputRef.current.scrollHeight;
                    }
                }, 0);
              }
          }
        }}
      />
      
      <AuthModal
        isOpen={showAuthModal}
        onClose={handleAuthClose}
        onSuccess={handleAuthSuccess}
        theme={theme}
      />
    </div>
  );
}
