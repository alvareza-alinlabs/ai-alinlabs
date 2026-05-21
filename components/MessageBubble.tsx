
import React, { useState, useRef, useEffect, useLayoutEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import { Message, GroundingChunk } from '../types';
import { User, AlertCircle, FileText, ArrowRight, Loader2, Code, Terminal, Copy, Edit2, Check, X, Database, Globe, Network, Image as ImageIcon, Download, BarChart3, BrainCircuit, ChevronDown, ChevronRight, ExternalLink, MoreHorizontal, Calculator, Trash2, Paintbrush } from 'lucide-react';
import { MindMapRenderer, parseMindMap } from './MindMapRenderer';
import { generateFileName, downloadFileAs } from '../lib/utils';


interface MessageBubbleProps {
  message: Message;
  contextText?: string;
  onViewDocument?: (content: string) => void;
  onViewCode?: (content: string) => void; 
  onViewStatistik?: (content: string) => void; 
  onViewMindMap?: (content: string) => void; 
  onEditAndResend?: (messageId: string, newText: string) => void;
  onDeleteMessage?: (messageId: string) => void;
  theme: 'dark' | 'light';
  isGlobalLoading?: boolean;
}

// Helper to clean raw text from reasoning tags for display
const separateReasoning = (rawText: string): { reasoning: string | null, content: string } => {
  const reasoningRegex = /<reasoning>([\s\S]*?)<\/reasoning>/;
  const match = rawText.match(reasoningRegex);
  
  if (match) {
    const reasoning = match[1].trim();
    const content = rawText.replace(reasoningRegex, '').trim();
    return { reasoning, content };
  }
  
  return { reasoning: null, content: rawText };
};

// Custom Markdown Table Parser - Styled for Lab Reports
// Removed in favor of react-markdown

// formatContent removed in favor of react-markdown

const remarkPlugins = [remarkGfm, remarkMath, remarkBreaks];
const rehypePlugins = [rehypeRaw, rehypeKatex];

const MarkdownRenderer = React.memo(({ content, theme, isUser }: { content: string, theme: 'dark' | 'light', isUser?: boolean }) => {
  const processedContent = React.useMemo(() => {
     if (!content) return '';
     let c = content
        .replace(/&lt;sup&gt;(.*?)&lt;\/sup&gt;/gi, '$^{\\text{$1}}$')
        .replace(/<sup>(.*?)<\/sup>/gi, '$^{\\text{$1}}$')
        .replace(/&lt;sub&gt;(.*?)&lt;\/sub&gt;/gi, '$_{\\text{$1}}$')
        .replace(/<sub>(.*?)<\/sub>/gi, '$_{\\text{$1}}$');
        
     // Normalize LaTeX brackets to markdown math delimiters
     c = c.replace(/\\\[([\s\S]*?)\\\]/g, '$$$$$1$$$$');
     c = c.replace(/\\\(([\s\S]*?)\\\)/g, '$$$1$$');
     
     return c;
  }, [content]);

  const components = useMemo(() => ({
        pre({children}: any) {
          return (
            <pre className={`p-3 md:p-4 rounded-xl my-3 overflow-x-auto text-xs md:text-sm font-mono border shadow-inner block w-full ${
              theme === 'dark' 
                ? 'bg-[#0f172a] text-emerald-400 border-white/10' 
                : 'bg-[#1c1c1e] text-emerald-300 border-slate-100/80'
            }`}>
               {children}
            </pre>
          )
        },
        code({node, className, children, ...props}: any) {
          const match = /language-(\w+)/.exec(className || '')
          const hasNewline = String(children).includes('\n')
          const isBlock = match || hasNewline

          if (isBlock) {
             return <code className={className} {...props}>{children}</code>
          }

          return (
            <code className={`px-1.5 py-0.5 rounded-md text-xs md:text-sm font-mono border ${
               theme === 'dark' 
                 ? 'bg-indigo-900/40 text-indigo-300 border-indigo-500/20' 
                 : 'bg-indigo-50 text-indigo-700 border-indigo-200'
            }`} {...props}>
              {children}
            </code>
          )
        },
        table({children}: any) {
          return (
             <div className="my-6 group">
                <div className={`flex items-center justify-between mb-2`}>
                   <div className={`flex items-center gap-2 text-[13px] font-semibold ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`}>
                      <BarChart3 size={14} /> Data Visualization
                   </div>
                </div>
                <div className={`overflow-x-auto rounded-xl border shadow-[0_2px_10px_rgb(0,0,0,0.02)] transition-all duration-300 ${
                  theme === 'dark' ? 'border-white/5 bg-[#1c1c1e]/50 group-hover:border-indigo-500/50' : 'border-slate-100 bg-white/90 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] group-hover:border-indigo-200'
                }`}>
                  <table className={`w-full text-sm text-left border-collapse ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                    {children}
                  </table>
                </div>
             </div>
          )
        },
        thead({children}: any) {
          return <thead className={`border-b text-xs uppercase tracking-wider font-semibold ${theme === 'dark' ? 'border-white/5 bg-[#0f172a] text-slate-400' : 'border-slate-100/80 bg-[#FCFCFC]/50 text-slate-500'}`}>{children}</thead>
        },
        th({children}: any) {
          const isEmpty = !children || (Array.isArray(children) && children.length === 0) || (typeof children === 'string' && children.trim() === '');
          const contentStr = isEmpty ? <span className="opacity-40">-</span> : children;
          return <th className="px-5 py-4 align-middle text-left whitespace-nowrap">{contentStr}</th>
        },
        td({children}: any) {
          return <td className={`px-4 md:px-5 py-2.5 md:py-3.5 align-middle border-b text-xs md:text-[13.5px] whitespace-pre-wrap ${theme === 'dark' ? 'border-white/5' : 'border-slate-100'}`}>{children}</td>
        },
        tr({children}: any) {
           return <tr className={`transition-colors ${theme === 'dark' ? 'hover:bg-[#2c2c2e]/50' : 'hover:bg-[#FCFCFC]'}`}>{children}</tr>
        },
        a({node, href, children, ...props}: any) {
            return (
                <a 
                    href={href} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={`font-medium underline underline-offset-2 transition-all ${
                        isUser 
                            ? 'text-white decoration-white/40 hover:decoration-white/80' 
                            : theme === 'dark' 
                                ? 'text-indigo-300 decoration-indigo-500/30 hover:text-indigo-200 hover:decoration-indigo-500' 
                                : 'text-indigo-600 decoration-indigo-500/30 hover:text-indigo-700 hover:decoration-indigo-500'
                    }`}
                    {...props}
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
        p({children}: any) {
            return <p className="mb-4 last:mb-0 leading-relaxed min-h-[1em] whitespace-pre-wrap">{children}</p>
        },
        strong({children}: any) {
            return <strong className={`font-semibold ${isUser ? 'text-white' : theme === 'dark' ? 'text-indigo-300' : 'text-slate-900'}`}>{children}</strong>
        },
        li({children}: any) {
            return <li className="pl-1">{children}</li>
        },
        h1({children}: any) {
            return <h1 className={`text-xl md:text-2xl font-semibold mt-5 md:mt-6 mb-3 md:mb-4 pb-2 border-b ${isUser ? 'border-white/20' : 'border-indigo-500/20'}`}>{children}</h1>
        },
        h2({children}: any) {
            return <h2 className="text-lg md:text-xl font-semibold mt-4 md:mt-5 mb-2 md:mb-3">{children}</h2>
        },
        h3({children}: any) {
            return <h3 className="text-base md:text-lg font-semibold mt-3 md:mt-4 mb-2">{children}</h3>
        },
        sup({children}: any) {
            return <sup className={`text-[0.8em] font-medium ${isUser ? 'text-indigo-100' : theme === 'dark' ? 'text-indigo-300' : 'text-indigo-600'}`}>{children}</sup>
        },
        sub({children}: any) {
            return <sub className={`text-[0.8em] font-medium ${isUser ? 'text-indigo-100' : theme === 'dark' ? 'text-indigo-300' : 'text-indigo-600'}`}>{children}</sub>
        },
        blockquote({children}: any) {
            return (
                <blockquote className={`border-l-4 pl-3 md:pl-4 py-1 my-3 md:my-4 italic text-xs md:text-sm ${
                    isUser 
                        ? 'border-white/40 text-indigo-50 bg-white/10 rounded-r-lg'
                        : theme === 'dark' 
                            ? 'border-indigo-500/50 text-slate-400 bg-white/5 rounded-r-lg' 
                            : 'border-indigo-500/50 text-slate-600 bg-[#FCFCFC] rounded-r-lg'
                }`}>
                    {children}
                </blockquote>
            )
        }
  }), [theme, isUser]);

  return (
    <ReactMarkdown
      remarkPlugins={remarkPlugins}
      rehypePlugins={rehypePlugins}
      components={components}
    >
      {processedContent}
    </ReactMarkdown>
  );
});

const formatTime = (date: Date) => {
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).replace('.', ':');
};

const LOADING_MESSAGES = [
  "Inisialisasi Protokol AI Lab...",
  "Mengurai struktur data...",
  "Melakukan penalaran mendalam...",
  "Verifikasi logika statistik...",
  "Finalisasi output..."
];

export const MessageBubble: React.FC<MessageBubbleProps> = React.memo(({ message, contextText, onViewDocument, onViewCode, onViewStatistik, onViewMindMap, onEditAndResend, onDeleteMessage, theme, isGlobalLoading }) => {
  const isUser = message.role === 'user';
  const isError = message.isError;
  const isStreaming = message.isStreaming;
  const isDocument = message.format === 'document';
  const isCode = message.format === 'code';
  const isStatistik = message.format === 'statistik';
  const isMindMap = message.format === 'mindmap';
  const isSpecialOutput = isDocument || isCode || isStatistik || isMindMap; 

  const [reasoningOpen, setReasoningOpen] = useState(false);
  const { reasoning, content } = separateReasoning(message.text);
  
  const [fakeProgress, setFakeProgress] = useState(0);
  const [isVisualStreaming, setIsVisualStreaming] = useState(isStreaming);
  const [isExpandedText, setIsExpandedText] = useState(false);
  const USER_TEXT_LIMIT = 250;

  useEffect(() => {
    if (isStreaming && !isUser) {
      setFakeProgress(0);
      setIsVisualStreaming(true);
      
      let expectedDuration = 3000;
      if (message.format === 'image') expectedDuration = 10000;
      else if (message.format === 'mindmap') expectedDuration = 15000;
      else if (message.format === 'document' || message.format === 'statistik') expectedDuration = 25000;
      else if (message.format === 'code') expectedDuration = 50000;
      
      const updateInterval = 100;
      const step = 100 / (expectedDuration / updateInterval);
      
      const interval = setInterval(() => {
        setFakeProgress(prev => {
          if (prev >= 99) return 99;
          return Math.min(99, prev + step + (Math.random() * (step * 0.2)));
        });
      }, updateInterval);
      return () => clearInterval(interval);
    } else if (!isStreaming && !isUser) {
      setFakeProgress(100);
      const timer = setTimeout(() => {
        setIsVisualStreaming(false);
      }, 700);
      return () => clearTimeout(timer);
    } else {
      setIsVisualStreaming(false);
    }
  }, [isStreaming, isUser, message.format]);

  // Jika sedang streaming dan ada reasoning tapi belum ada content, buka reasoning otomatis
  useEffect(() => {
     if (isStreaming && reasoning && !content) {
         setReasoningOpen(true);
     }
  }, [isStreaming, reasoning, content]);

  const previewText = useMemo(() => {
    // Strip markdown formatting for a cleaner preview
    const stripped = content
      .replace(/[#*`~_]/g, '')
      .replace(/\|/g, ', ') // replace table columns with commas
      .replace(/<[^>]*>?/g, '') // strip html tags
      .replace(/\s+/g, ' ') // replace multiple spaces/newlines with single space
      .trim();
    return stripped.length > 80 ? stripped.slice(0, 80) + '...' : stripped;
  }, [content]);
  
  const contextSnippet = useMemo(() => {
    if (!contextText) return "";
    let snippet = contextText.trim().replace(/\n/g, ' ');
    if (snippet.length > 50) snippet = snippet.slice(0, 50) + "...";
    return snippet;
  }, [contextText]);

  // --- Loading Animation State ---
  const dynamicLoadingMessages = useMemo(() => {
    const base = [
      "Inisialisasi Protokol AI Lab...",
      "Mengurai struktur data...",
      "Melakukan penalaran mendalam...",
      "Verifikasi logika akademik...",
      "Finalisasi output..."
    ];
    if (contextText) {
      // Hilangkan format markdown umum (bold, italic, strikethrough, code, headers)
      let cleanText = contextText.replace(/[*_~`#>-]/g, '').trim();
      let snippet = cleanText.split('\n')[0]; // Ambil baris pertama
      if (snippet.length > 40) snippet = snippet.slice(0, 40) + "...";
      return [
        "Inisialisasi Protokol AI Lab...",
        `Menganalisis perintah: "${snippet}"`,
        "Melakukan penalaran & pencarian referensi...",
        "Menyusun struktur konteks...",
        "Finalisasi output yang relevan..."
      ];
    }
    return base;
  }, [contextText]);

  const imageLoadingMessages = [
    "Mencari referensi gambar yang sesuai...",
    "Menemukan ide gambar yang tepat...",
    "Meracik warna dan komposisi gambar...",
    "Menggambar struktur utama visual...",
    "Menambahkan detail dan pencahayaan...",
    "Tahap penyelesaian akhir..."
  ];

  const [loadingStepIndex, setLoadingStepIndex] = useState(0);

  useEffect(() => {
    if (isStreaming) {
      const interval = setInterval(() => {
        setLoadingStepIndex((prev) => prev + 1);
      }, 1800); 
      return () => clearInterval(interval);
    } else {
      setLoadingStepIndex(0);
    }
  }, [isStreaming]);

  const loadingStatus = isVisualStreaming ? dynamicLoadingMessages[loadingStepIndex % dynamicLoadingMessages.length] : "Selesai";
  const currentImageLoadingText = imageLoadingMessages[loadingStepIndex % imageLoadingMessages.length];

  // --- Interaction State ---
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.text);
  const [justCopied, setJustCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea logic using useLayoutEffect to prevent flickering
  useLayoutEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [editText, isEditing]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMenu]);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(content); // Copy main content only
    setJustCopied(true);
    setTimeout(() => setJustCopied(false), 2000);
    setShowMenu(false);
  };

  const handleDownloadReasoning = async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!reasoning) return;
      const filename = generateFileName('Log', 'Pemikiran-AI', 'txt');
      await downloadFileAs(filename, reasoning, 'text/plain');
  };

  const handleEditStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditText(message.text);
    setIsEditing(true);
    setShowMenu(false);
  };

  const handleSaveEdit = () => {
    if (editText.trim() !== message.text) {
      if (onEditAndResend) {
        onEditAndResend(message.id, editText);
      }
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditText(message.text);
    setIsEditing(false);
  };

  const toggleMenu = (e: React.MouseEvent) => {
    if (isStreaming || isEditing) return;
    e.stopPropagation(); 
    setShowMenu(!showMenu);
  };

  // --- IMAGE RENDERING ---
  const renderImage = () => {
    if (!message.image) return null;
    const isBase64 = !message.image.startsWith('/') && !message.image.startsWith('http');
    const imageSrc = isBase64 ? `data:image/png;base64,${message.image}` : message.image;
    
    // Determine download extension based on format
    const isWebP = message.image.endsWith('.webp');
    const downloadExt = isWebP ? 'webp' : 'png';
    
    return (
        <div className="mt-2 md:mt-3 mb-2 md:mb-4 relative group overflow-hidden rounded-xl border border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-black/50">
           <img 
             src={imageSrc} 
             alt="Generated by Gemini" 
             className="w-full h-auto object-contain max-w-full hover:scale-[1.02] transition-transform duration-700 ease-in-out"
           />
           <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4 pointer-events-none">
              <span className="text-white text-[10px] md:text-[11px] font-semibold bg-indigo-600/80 px-1.5 py-0.5 md:px-2 md:py-1 rounded backdrop-blur-sm shadow-sm">
                 AlinLabs Creator
              </span>
              <a 
                href={imageSrc} 
                download={`alin-lab-gen-${Date.now()}.${downloadExt}`}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-lg text-white backdrop-blur-md transition-colors pointer-events-auto shadow-sm"
                title="Unduh Gambar"
              >
                 <Download size={16} className="md:w-[18px] md:h-[18px]" />
              </a>
           </div>
        </div>
    );
  };

  // --- FILE RENDERING ---
  const renderFile = () => {
    if (!message.file) return null;
    return (
        <div className={`mt-2 mb-2 md:mb-3 p-2 md:p-3 rounded-xl border flex items-center gap-2 md:gap-3 ${
            theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-[#FCFCFC] border-slate-100/80'
        }`}>
            <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg flex items-center justify-center ${
                theme === 'dark' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-100 text-indigo-600'
            }`}>
                <FileText className="w-4 h-4 md:w-5 md:h-5" />
            </div>
            <div className="flex-1 min-w-0">
                <p className={`text-xs md:text-sm font-medium truncate ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>
                    {message.file.name}
                </p>
                <p className={`text-[10px] md:text-xs truncate ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                    {message.file.mimeType}
                </p>
            </div>
        </div>
    );
  };

  return (
    <div className={`flex w-full mb-3 md:mb-6 animate-in slide-in-from-bottom-2 duration-300 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[95%] md:max-w-[85%] gap-2 md:gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-6 h-6 md:w-8 md:h-8 rounded-lg md:rounded-xl flex items-center justify-center shadow-[0_4px_20px_rgb(0,0,0,0.03)] overflow-hidden mt-1 md:mt-1.5 transition-transform hover:scale-[1.02] border ${
          isUser 
            ? 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white border-indigo-400/30' 
            : isError 
              ? 'bg-red-500/80 text-white border-red-400/30'
              : theme === 'dark' ? 'bg-[#2c2c2e] border-white/10' : 'bg-white border-slate-100/80'
        }`}>
          {isUser ? (
            <User size={16} />
          ) : isError ? (
            <AlertCircle size={16} />
          ) : (
            <img 
              src="/gambar/logo-icon.png" 
              alt="AI" 
              className="w-full h-full object-contain p-1"
            />
          )}
        </div>

        {/* Content Container Wrapper */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} flex-1 min-w-0 relative group`}>
          
          {/* FLOATING ACTION MENU (SMART POSITIONING INSIDE BUBBLE) */}
          {showMenu && (
             <div 
               ref={menuRef}
               className={`absolute z-50 p-1 rounded-xl shadow-xl backdrop-blur-md border transform transition-all duration-300 animate-in fade-in zoom-in-95 flex items-center gap-1 top-2 right-2 ${
                 theme === 'dark' 
                   ? 'bg-[#1c1c1e]/95 border-white/10 shadow-black/50' 
                   : 'bg-white/95 border-slate-100/80 shadow-slate-200/50'
               }`}
             >
                <button 
                  onClick={handleCopy}
                  className={`p-2 rounded-lg transition-colors flex items-center gap-2 text-xs font-medium ${
                    theme === 'dark' ? 'hover:bg-white/10 text-slate-300' : 'hover:bg-slate-100 text-slate-600'
                  }`}
                  title="Salin Teks"
                >
                   {justCopied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                </button>

                {isUser && (
                  <button 
                    onClick={handleEditStart}
                    className={`p-2 rounded-lg transition-colors flex items-center gap-2 text-xs font-medium ${
                      theme === 'dark' ? 'hover:bg-white/10 text-slate-300' : 'hover:bg-slate-100 text-slate-600'
                    }`}
                    title="Edit Prompt"
                  >
                     <Edit2 size={14} />
                  </button>
                )}
                
                <div className={`w-px h-4 mx-0.5 ${theme === 'dark' ? 'bg-white/10' : 'bg-slate-200'}`}></div>
                <button 
                  onClick={() => {
                     setShowMenu(false);
                     if (onDeleteMessage) {
                         onDeleteMessage(message.id);
                     }
                  }} 
                  className={`p-2 rounded-md hover:bg-red-500/10 hover:text-red-500 text-slate-400 hover:opacity-100 transition-colors`}
                  title="Hapus Pesan"
                >
                   <Trash2 size={14} />
                </button>
                <div className={`w-px h-4 mx-0.5 ${theme === 'dark' ? 'bg-white/10' : 'bg-slate-200'}`}></div>
                <button onClick={() => setShowMenu(false)} className={`p-2 rounded-md hover:bg-[#FCFCFC]0/10 text-slate-400 hover:text-slate-200 transition-colors`}>
                   <X size={14} />
                </button>
             </div>
          )}

          {isEditing ? (
            // --- EDIT MODE ---
            <div className={`w-full md:w-[600px] p-3 rounded-[1.25rem] border ${
               theme === 'dark' ? 'bg-[#2c2c2e] border-indigo-500/50' : 'bg-white border-indigo-300 shadow-[0_8px_30px_rgb(0,0,0,0.04)]'
            }`}>
               <textarea 
                 ref={textareaRef}
                 value={editText} 
                 onChange={(e) => setEditText(e.target.value)}
                 className={`w-full bg-transparent resize-none focus:outline-none text-sm leading-relaxed mb-3 ${
                    theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                 }`}
                 style={{ minHeight: '60px', overflow: 'hidden' }}
                 autoFocus
               />
               <div className="flex justify-end gap-2">
                  <button 
                    onClick={handleCancelEdit}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      theme === 'dark' ? 'bg-white/5 hover:bg-white/10 text-slate-400' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    }`}
                  >
                    Batal
                  </button>
                  <button 
                    onClick={handleSaveEdit}
                    disabled={!editText.trim() || editText === message.text}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Simpan & Kirim Ulang
                  </button>
               </div>
            </div>
          ) : (
            // --- VIEW MODE ---
            <>
              {isSpecialOutput && !isUser ? (
                isVisualStreaming ? (
                  // --- Holographic Loading Card ---
                  <div className={`relative w-full md:w-96 rounded-[1.25rem] overflow-hidden border backdrop-blur-md shadow-xl group ${
                    theme === 'dark' 
                      ? 'border-indigo-500/30 bg-[#1c1c1e]/40 shadow-[0_0_30px_rgba(99,102,241,0.15)]' 
                      : 'border-indigo-200 bg-white/80'
                  }`}>
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-500/10 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]"></div>
                    
                    <div className="p-5 relative z-10">
                       <div className="flex items-center gap-4 mb-4">
                          <div className="relative w-10 h-10 flex items-center justify-center">
                            <div className="absolute inset-0 bg-indigo-500 rounded-full animate-ping opacity-20"></div>
                            <div className={`relative z-10 w-full h-full rounded-xl border flex items-center justify-center ${
                              theme === 'dark' 
                                ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300' 
                                : 'bg-indigo-50 border-indigo-200 text-indigo-600'
                            }`}>
                                {isCode ? <Code size={20} className="animate-pulse" /> : isStatistik ? <Calculator size={20} className="animate-pulse" /> : isMindMap ? <Network size={20} className="animate-pulse" /> : isDocument ? <FileText size={20} className="animate-pulse" /> : <Globe size={20} className="animate-pulse" />}
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <span className="text-[12.5px] font-semibold text-indigo-500 uppercase tracking-wider mb-1">
                                        {isCode ? 'Sistem Arsitek' : isStatistik ? 'Mesin Kalkulasi' : isMindMap ? 'Pembuat Mind Map' : 'Pelajari Dan Riset Mendalam'}
                                    </span>
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse mb-1"></span>
                                </div>
                                <span className="text-[12.5px] font-semibold text-indigo-500 mb-1">{Math.floor(fakeProgress)}%</span>
                            </div>
                            <div className={`text-sm font-medium animate-pulse transition-all duration-300 ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>{loadingStatus}</div>
                            <div className="w-full bg-slate-200/20 rounded-full h-1.5 mt-3 overflow-hidden relative">
                              <div className="absolute top-0 left-0 h-full bg-indigo-500 transition-all duration-300 ease-out" style={{ width: `${fakeProgress}%` }}></div>
                            </div>
                          </div>
                       </div>
                    </div>
                  </div>
                ) : (
                  // --- Finished Card ---
                  <div 
                    onClick={(e) => {
                      toggleMenu(e);
                    }}
                    className={`group relative w-full md:w-96 rounded-[1.25rem] overflow-hidden border backdrop-blur-sm cursor-pointer transition-all duration-300 shadow-[0_8px_30px_rgb(0,0,0,0.04)] ${
                      theme === 'dark'
                        ? 'border-white/5 bg-[#2c2c2e]/50 hover:border-indigo-500/50 hover:bg-[#2c2c2e]/80 hover:shadow-indigo-500/10'
                        : 'border-slate-100 bg-white/90 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] hover:shadow-xl hover:shadow-indigo-100/50'
                    } ${showMenu ? 'shadow-[0_8px_30px_rgb(0,0,0,0.04)] shadow-indigo-500/30 border-indigo-400' : ''}`}
                  >
                    <div className={`p-4 border-b flex items-center gap-3 relative z-10 ${theme === 'dark' ? 'border-white/5' : 'border-slate-100'}`}>
                      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                        theme === 'dark'
                          ? 'bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border-white/5 text-indigo-300'
                          : 'bg-indigo-50 border-indigo-100 text-indigo-600'
                      }`}>
                        {isCode ? <Code size={20} /> : isStatistik ? <Calculator size={20} /> : isMindMap ? <Network size={20} /> : <FileText size={20} />}
                      </div>
                      <div>
                        <h4 className={`font-semibold text-sm transition-colors ${theme === 'dark' ? 'text-slate-100 group-hover:text-indigo-300' : 'text-slate-800 group-hover:text-indigo-600'}`}>
                            {message.isAborted ? 'AI Berhenti' : (isCode ? 'Sistem Teroptimasi' : isStatistik ? 'Hasil Olah Data' : isMindMap ? 'Mind Map Visual' : 'Karya Ilmiah Selesai')}
                        </h4>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wide flex items-center gap-1">
                            <Database size={10} />
                            {message.isAborted ? 'Dihentikan' : (isCode ? 'Siap Digunakan' : isStatistik ? 'Terkalkulasi' : isMindMap ? 'Grafik Selesai' : 'Selesai Diverifikasi')}
                        </p>
                      </div>
                    </div>
                    
                    <div className="p-5 relative z-10">
                       <div className={`text-xs mb-4 line-clamp-2 leading-relaxed opacity-80 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                         {message.isAborted ? (
                             <span>AI berhenti sebelum menyelesaikan generate.</span>
                         ) : isCode ? (
                             <span>Kode tentang "{contextSnippet || previewText}" telah selesai di-generate dan siap digunakan.</span>
                         ) : isStatistik ? (
                             <span>Analisis data statistik Anda terkait "{contextSnippet || previewText}" telah berhasil diproses.</span>
                         ) : isMindMap ? (
                             <span>Mind map untuk "{contextSnippet || previewText}" telah berhasil dirender.</span>
                         ) : (
                             `"${previewText}"`
                         )}
                       </div>
                       
                       {/* Render Image in Document Card if exists */}
                       {message.image && (
                          <div className="mb-4 rounded-lg overflow-hidden h-auto relative border border-white/10 group-hover:scale-[1.02] transition-transform">
                              <img src={!message.image.startsWith('/') && !message.image.startsWith('http') ? `data:image/png;base64,${message.image}` : message.image} className="w-full h-auto object-contain max-w-full" />
                              <div className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/10 transition-colors pointer-events-none">
                                  <ImageIcon className="text-white drop-shadow-[0_4px_20px_rgb(0,0,0,0.03)]" size={24} />
                              </div>
                          </div>
                       )}

                        {!message.isAborted && (
                            <div className="flex items-center justify-end w-full">
                              <button 
                                onClick={(e) => {
                                    e.stopPropagation(); 
                                    if (isCode && onViewCode) {
                                        onViewCode(content);
                                    } else if (isStatistik && onViewStatistik) {
                                        onViewStatistik(content);
                                    } else if (isMindMap && onViewMindMap) {
                                        onViewMindMap(content);
                                    } else if (onViewDocument) {
                                        onViewDocument(content);
                                    }
                                }}
                                className={`text-[12.5px] font-semibold flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all ${
                                theme === 'dark'
                                  ? 'text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20'
                                  : 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100'
                              }`}>
                                {isCode ? <Terminal size={14} /> : isStatistik ? <BarChart3 size={14} /> : isMindMap ? <Network size={14} /> : <ArrowRight size={14} />} 
                                BUKA
                              </button>
                            </div>
                        )}
                    </div>
                  </div>
                )
              ) : (
                // --- Standard Text Bubble ---
                <div 
                  onClick={toggleMenu}
                  className={`relative px-3 md:px-4 py-2 md:py-3 rounded-xl md:rounded-[1.25rem] shadow-[0_2px_10px_rgb(0,0,0,0.02)] text-[12px] md:text-sm leading-snug md:leading-relaxed backdrop-blur-sm min-h-[32px] md:min-h-[36px] inline-block max-w-[98%] md:max-w-full cursor-pointer transition-all duration-300 group/bubble ${
                  isUser 
                    ? 'bg-gradient-to-br from-indigo-400 to-indigo-600 text-white rounded-tr-none hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-indigo-500/20 hover:-translate-y-[1px]' 
                    : isError
                      ? (theme === 'dark' ? 'bg-red-900/20 border border-red-500/30 text-red-200' : 'bg-red-50 border border-red-200 text-red-800') + ' rounded-tl-none'
                      : (theme === 'dark' 
                          ? 'bg-[#2c2c2e]/80 border border-white/5 text-slate-200 hover:bg-[#2c2c2e] hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)]' 
                          : 'bg-white border border-slate-100 text-slate-800 shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:bg-[#FCFCFC] hover:shadow-[0_4px_20px_rgb(0,0,0,0.03)]') + ' rounded-tl-none'
                  } ${showMenu ? 'shadow-[0_8px_30px_rgb(0,0,0,0.04)] shadow-indigo-500/30 -translate-y-0.5' : ''}`}
                >
                   {/* Content */}
                   {isVisualStreaming && message.text.length === 0 && !message.image ? (
                      message.format === 'image' ? (
                        <div className={`flex flex-col items-center justify-center relative overflow-hidden bg-slate-100/50 dark:bg-[#1c1c1e]/50 w-full min-w-[280px] md:min-w-[400px] h-[250px] md:h-[300px] rounded-xl border ${theme === 'dark' ? 'border-white/10' : 'border-indigo-100'}`}>
                          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 to-purple-500/5 animate-pulse"></div>
                          <div className="flex flex-col items-center gap-4 relative z-10 p-6 text-center">
                            <div className="relative w-16 h-16 flex items-center justify-center">
                               <div className="absolute inset-0 bg-indigo-500/20 rounded-full animate-ping"></div>
                               <Paintbrush size={32} className={`animate-bounce drop-shadow-md ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`} />
                            </div>
                            <span className={`text-sm md:text-base font-semibold animate-pulse ${theme === 'dark' ? 'text-indigo-300' : 'text-indigo-700'}`}>
                              {currentImageLoadingText}
                            </span>
                            <div className="w-48 bg-slate-200/20 rounded-full h-1.5 mt-2 overflow-hidden relative">
                              <div className="absolute top-0 -left-1/2 h-full w-1/2 bg-gradient-to-r from-transparent via-indigo-500 to-transparent animate-[shimmer_1.5s_infinite]"></div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="px-3 py-1.5 flex items-center justify-center gap-1.5 h-7">
                          <div className={`w-1.5 h-1.5 rounded-full animate-[bounce_1.4s_infinite_0s] ${theme === 'dark' ? 'bg-indigo-400' : 'bg-indigo-500'}`}></div>
                          <div className={`w-1.5 h-1.5 rounded-full animate-[bounce_1.4s_infinite_0.2s] ${theme === 'dark' ? 'bg-indigo-400' : 'bg-indigo-500'}`}></div>
                          <div className={`w-1.5 h-1.5 rounded-full animate-[bounce_1.4s_infinite_0.4s] ${theme === 'dark' ? 'bg-indigo-400' : 'bg-indigo-500'}`}></div>
                        </div>
                      )
                   ) : (
                     <div className="flex flex-col flex-wrap relative min-w-[60px]">
                        
                        {/* REASONING COLLAPSIBLE (TRANSPARENT AI) */}
                        {!isUser && reasoning && (
                            <div className={`mb-2 md:mb-4 rounded-lg border overflow-hidden transition-all duration-300 group/reasoning ${
                                theme === 'dark' ? 'bg-black/30 border-white/5' : 'bg-[#FCFCFC] border-slate-100/80'
                            }`}>
                                <div className="flex items-center justify-between p-2">
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); setReasoningOpen(!reasoningOpen); }}
                                    className={`flex items-center gap-2 text-[13px] font-semibold tracking-widet transition-colors ${
                                      theme === 'dark' ? 'text-indigo-400 hover:text-indigo-300' : 'text-indigo-600 hover:text-indigo-700'
                                    }`}
                                  >
                                      <BrainCircuit size={14} className={theme === 'dark' ? 'text-indigo-500' : 'text-indigo-600'} />
                                      <span>Logika AI</span>
                                      {reasoningOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                                  </button>
                                  
                                  {/* Download Logic Button */}
                                  <button 
                                    onClick={handleDownloadReasoning}
                                    className={`opacity-0 group-hover/reasoning:opacity-100 transition-opacity p-1 rounded hover:bg-white/10 ${theme === 'dark' ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
                                    title="Unduh Logika (.txt)"
                                  >
                                     <Download size={12} />
                                  </button>
                                </div>
                                
                                {reasoningOpen && (
                                    <div className={`p-3 pt-0 text-xs font-mono leading-relaxed border-t overflow-x-auto ${
                                        theme === 'dark' 
                                            ? 'text-slate-300 border-white/5 bg-[#0a0a0a]/50 selection:bg-indigo-500/30' 
                                            : 'text-slate-700 border-slate-100 bg-white/90 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)]/50 selection:bg-indigo-100'
                                    }`}>
                                        <div className="opacity-50 mb-2 font-semibold">// PROSES BERPIKIR (CHAIN OF THOUGHT)</div>
                                        <MarkdownRenderer content={reasoning} theme={theme} />
                                    </div>
                                )}
                            </div>
                        )}

                        {/* RENDER MEDIA (IMAGE OR VIDEO) */}
                        {renderImage()}
                        {renderFile()}

                        <div className="break-words select-text mb-1 block w-full max-w-full overflow-x-auto">
                            {isUser && content.length > USER_TEXT_LIMIT ? (
                                <>
                                    <MarkdownRenderer 
                                        content={isExpandedText ? content : content.slice(0, USER_TEXT_LIMIT) + '...'} 
                                        theme={theme} 
                                        isUser={isUser}
                                    />
                                    <div className="flex justify-end mt-2">
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); setIsExpandedText(!isExpandedText); }}
                                            className={`text-[11px] font-semibold hover:opacity-100 ${isUser ? 'text-white opacity-90 hover:opacity-100' : theme === 'dark' ? 'text-indigo-200 opacity-90' : 'text-indigo-600 opacity-80'}`}
                                        >
                                            {isExpandedText ? 'Tutup selengkapnya' : 'Lihat selengkapnya'}
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <MarkdownRenderer content={content} theme={theme} isUser={isUser} />
                            )}
                        </div>
                        
                        {/* GROUNDING / CITATIONS */}
                        {!isUser && message.groundingMetadata && message.groundingMetadata.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-dashed opacity-80 flex flex-wrap gap-2 animate-in fade-in duration-500" style={{ borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }}>
                                {message.groundingMetadata.map((g, idx) => (
                                    g.web && (
                                        <a 
                                            key={idx}
                                            href={g.web.uri}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={(e) => e.stopPropagation()}
                                            className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-medium transition-colors ${
                                                theme === 'dark' 
                                                ? 'bg-indigo-900/30 text-indigo-300 hover:bg-indigo-900/50' 
                                                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                                            }`}
                                        >
                                            <Globe size={10} />
                                            <span className="truncate max-w-[150px]">{g.web.title}</span>
                                            <ExternalLink size={8} className="opacity-50" />
                                        </a>
                                    )
                                ))}
                            </div>
                        )}
                        
                        {/* Timestamp - Positioned cleanly at the end using flex self-end */}
                        <div className={`text-[10px] select-none text-right mt-1 opacity-70 ${
                            isUser 
                               ? 'text-indigo-100' 
                               : (theme === 'dark' ? 'text-slate-400' : 'text-slate-400')
                        }`}>
                            {formatTime(message.timestamp)}
                        </div>
                     </div>
                   )}
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
});
