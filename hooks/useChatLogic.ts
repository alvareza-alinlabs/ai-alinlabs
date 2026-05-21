import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { ChatSession, Message, ChatSettings, OutputFormat } from '../types';
import { MODELS, INITIAL_MESSAGE_TEXT, DEFAULT_ACADEMIC_CONFIG } from '../constants';
import { extractTextFromFile } from '../services/fileParserService';
import { streamChatResponse, optimizePrompt, summarizeAttachment } from '../services/geminiService';
import { storage } from '../lib/storage';

export const createNewSession = (): ChatSession => ({
  id: Date.now().toString(),
  title: 'Sesi Baru',
  updatedAt: new Date(),
  messages: [
    {
      id: 'init',
      role: 'model',
      text: INITIAL_MESSAGE_TEXT,
      timestamp: new Date(),
      format: 'text'
    },
  ],
  settings: {
    modelId: MODELS[0].id,
    outputFormat: 'text',
    customInstruction: '', 
    academicConfig: { ...DEFAULT_ACADEMIC_CONFIG },
    thesisMetode: 'kuantitatif',
    thesisJurusan: '',
    thesisKonsentrasi: '',
    thesisTitle: '',
    thesisXVariables: [],
    thesisY: '',
    thesisLokasi: '',
    thesisBatasan: '',
    catatanRevisi: '',
    daftarReferensi: ''
  },
});

export interface Attachment {
  type: 'image' | 'file';
  data: string; // base64
  mimeType: string;
  name: string;
  rawFile?: File;
}

export function useChatLogic() {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem('ailab_sessions');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map((s: any) => ({
          ...s,
          updatedAt: new Date(s.updatedAt),
          messages: s.messages.map((m: any) => ({
            ...m,
            timestamp: new Date(m.timestamp),
            isStreaming: false
          })).filter((m: any) => m.text?.trim() || m.image || m.file || m.isError || m.reasoningContent),
          settings: {
             ...s.settings,
             academicConfig: s.settings.academicConfig || { ...DEFAULT_ACADEMIC_CONFIG }
          }
        }));
      }
    } catch (e) {
      console.error("Failed to load sessions", e);
    }
    return [createNewSession()];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    return localStorage.getItem('ailab_active_id') || sessions[0]?.id;
  });

  const [isLoading, setIsLoading] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];
  const activeModel = MODELS.find(m => m.id === activeSession.settings.modelId) || MODELS[0];
  const isFreshSession = activeSession.messages.length === 1 && activeSession.messages[0].id === 'init';

  useEffect(() => {
    if (sessions.length > 0 && !sessions.some(s => s.id === activeSessionId)) {
      setActiveSessionId(sessions[0].id);
    }
  }, [sessions, activeSessionId]);

  useEffect(() => {
    storage.setItem('ailab_sessions', sessions, 500); 
  }, [sessions]);

  useEffect(() => {
    storage.setItem('ailab_active_id', activeSessionId, 100);
  }, [activeSessionId]);

  const updateSessionById = useCallback((sessionId: string, updater: (session: ChatSession) => ChatSession) => {
    setSessions(prev => prev.map(s => s.id === sessionId ? updater(s) : s));
  }, []);

  const updateActiveSession = useCallback((updater: (session: ChatSession) => ChatSession) => {
    updateSessionById(activeSession.id, updater);
  }, [activeSession.id, updateSessionById]);

  const handleUpdateSettings = useCallback((newSettings: ChatSettings) => {
    let modelId = newSettings.modelId;
    if (newSettings.outputFormat === 'image') {
        modelId = 'mode-flash'; 
    } else if (newSettings.outputFormat === 'text') {
        modelId = 'mode-flash';
    } else if (newSettings.outputFormat === 'document' || newSettings.outputFormat === 'code' || newSettings.outputFormat === 'mindmap' || newSettings.outputFormat === 'statistik') {
        modelId = 'mode-smart';
    }
    
    updateActiveSession(s => ({ ...s, settings: { ...newSettings, modelId } }));
  }, [updateActiveSession]);

  const processAIResponse = async (userText: string, currentSessionHistory: Message[], overrideSettings?: ChatSettings, explicitAttachment?: Attachment | null): Promise<string> => {
      const targetSessionId = activeSession.id; 
      const currentSettings = overrideSettings || activeSession.settings;

      if (isLoading && abortControllerRef.current) {
          abortControllerRef.current.abort();
      }
      setIsLoading(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;
      
      const aiMessageId = (Date.now() + 1).toString();

      try {
        updateSessionById(targetSessionId, s => ({
          ...s,
          settings: overrideSettings || s.settings, 
          messages: [
            ...s.messages.map(m => ({ ...m, isStreaming: false })), 
            {
              id: aiMessageId,
              role: 'model',
              text: '', 
              timestamp: new Date(),
              format: currentSettings.outputFormat,
              isStreaming: true
            }
          ]
        }));

        const activeModelForCall = MODELS.find(m => m.id === currentSettings.modelId) || MODELS[0];
        const apiModelId = activeModelForCall.apiModel;

        const apiHistory = currentSessionHistory
            .filter(m => m.id !== 'init' && !m.isError)
            .map(m => {
                const parts: any[] = [{ text: m.text }];
                
                if (m.image) {
                    parts.push({ inlineData: { mimeType: 'image/png', data: m.image } });
                }
                
                if (m.file) {
                    if (m.file.mimeType === 'text/plain') {
                         parts.push({ text: `\n\n[Attached File: ${m.file.name}]\n${m.file.data}` });
                    } else {
                         parts.push({ inlineData: { mimeType: m.file.mimeType, data: m.file.data } });
                    }
                }
                
                return {
                    role: m.role,
                    parts: parts
                };
            });

        let fullText = '';
        const finalSettings = currentSettings;

        await streamChatResponse(
          apiModelId,
          apiHistory as any,
          userText,
          explicitAttachment,
          finalSettings, 
          (textChunk, imageChunk, groundingChunks) => {
            fullText = textChunk;
            
            if (imageChunk) {
               fullText = textChunk; 
            }

            updateSessionById(targetSessionId, s => ({
              ...s,
              messages: s.messages.map(m => m.id === aiMessageId ? { 
                  ...m, 
                  text: fullText,
                  image: imageChunk || m.image,
                  groundingMetadata: groundingChunks || m.groundingMetadata
              } : m)
            }));
          },
          controller.signal
        );

        if (!controller.signal.aborted) {
            updateSessionById(targetSessionId, s => ({
              ...s,
              messages: s.messages.map(m => m.id === aiMessageId ? { ...m, isStreaming: false } : m)
            }));
        } else {
            updateSessionById(targetSessionId, s => ({
              ...s,
              messages: s.messages.map(m => m.id === aiMessageId ? { ...m, isStreaming: false, isAborted: true } : m)
            }));
        }

      } catch (error: any) {
        if (controller.signal.aborted || error.name === "AbortError" || error.message?.includes("aborted") || error.message?.includes("Aborted")) {
            console.log("Chat aborted gracefully.");
            updateSessionById(targetSessionId, s => ({
              ...s,
              messages: s.messages.map(m => m.id === aiMessageId ? { ...m, isStreaming: false, isAborted: true } : m)
            }));
            return;
        }

        console.error("Chat Error:", error);
        updateSessionById(targetSessionId, s => ({
          ...s,
          messages: s.messages.map(m => m.id === aiMessageId ? {
            ...m,
            text: "Maaf, terjadi kesalahan saat menghubungi AI. Silakan coba lagi.",
            isStreaming: false,
            isError: true,
            format: 'text'
          } : m)
        }));
      } finally {
        if (abortControllerRef.current === controller) {
            setIsLoading(false);
            abortControllerRef.current = null;
        }
      }
      return aiMessageId;
  };

  const handleStopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsLoading(false);
      
      updateActiveSession(s => {
        const lastMsg = s.messages[s.messages.length - 1];
        if (lastMsg && lastMsg.role === 'model' && lastMsg.isStreaming) {
           return {
             ...s,
             messages: s.messages.map(m => m.id === lastMsg.id ? { ...m, isStreaming: false, text: m.text + " [Stopped]" } : m)
           };
        }
        return s;
      });
    }
  }, [updateActiveSession]);

  const handleEditAndResend = async (messageId: string, newText: string) => {
    const msgIndex = activeSession.messages.findIndex(m => m.id === messageId);
    if (msgIndex === -1) return;

    const keptMessages = activeSession.messages.slice(0, msgIndex);
    
    const updatedUserMessage: Message = {
        ...activeSession.messages[msgIndex],
        text: newText,
        timestamp: new Date(), 
        isError: false 
    };

    updateActiveSession(s => ({
        ...s,
        messages: [...keptMessages, updatedUserMessage]
    }));

    await processAIResponse(newText, keptMessages);
  };

  const handleDeleteMessage = useCallback((messageId: string) => {
    updateActiveSession(s => {
      const remainingMessages = s.messages.filter(m => m.id !== messageId);
      if (remainingMessages.length <= 1) {
          localStorage.removeItem('ailab_demo_prompts_used');
          window.dispatchEvent(new Event('demo_prompts_cleared'));
      }
      return {
        ...s,
        messages: remainingMessages
      };
    });
  }, [updateActiveSession]);
  
  const handleUpdateMessageContent = useCallback((messageId: string, newText: string) => {
      updateActiveSession(s => ({
        ...s,
        messages: s.messages.map(m => m.id === messageId ? { ...m, text: newText } : m),
        updatedAt: new Date()
      }));
  }, [updateActiveSession]);

  const handleUpdateSkripsiFinal = useCallback((newContent: string) => {
      updateActiveSession(s => {
          const docMessages = s.messages.filter(m => m.role === 'model' && m.format === 'document' && !m.isError && m.text.trim());
          if (docMessages.length === 0) return s;
          const lastDocId = docMessages[docMessages.length - 1].id;

          return {
              ...s,
              messages: s.messages.map(m => {
                  if (m.id === lastDocId) {
                      return { ...m, text: newContent };
                  }
                  if (m.role === 'model' && m.format === 'document' && !m.isError && m.text.trim()) {
                      return { ...m, format: 'text', text: '*Bagian draf ini telah digabungkan ke versi dokumen terbaru.*' };
                  }
                  return m;
              }),
              updatedAt: new Date()
          };
      });
  }, [updateActiveSession]);

  const handleNewChat = useCallback(() => {
    const newSession = createNewSession();
    setSessions(prev => [...prev, newSession]);
    setActiveSessionId(newSession.id);
  }, []);

  const handleDeleteSession = useCallback((id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newSessions = sessions.filter(s => s.id !== id);
    if (newSessions.length === 0) {
      const newSession = createNewSession();
      setSessions([newSession]);
      setActiveSessionId(newSession.id);
    } else {
      setSessions(newSessions);
      if (activeSessionId === id) {
        setActiveSessionId(newSessions[newSessions.length - 1].id);
      }
    }
  }, [sessions, activeSessionId]);

  const handleRenameSession = useCallback((sessionId: string, newTitle: string) => {
    updateSessionById(sessionId, session => ({
      ...session,
      title: newTitle
    }));
  }, [updateSessionById]);

  return {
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
  };
}
