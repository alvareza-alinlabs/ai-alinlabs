
import React, { useState, useEffect, useMemo } from 'react';
import { X, Play, Code, Layout, Monitor, FileCode, Check, Copy, Download, Sparkles, ZoomIn, ZoomOut, WrapText } from 'lucide-react';
import { HeaderDetail } from './HeaderDetail';
import { Prompter } from './Prompter';
import { generateFileName, encodeAlinlabsData, downloadFileAs } from '../../lib/utils';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, coy } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface CodePreviewProps {
  content: string;
  onClose: () => void;
  theme: 'dark' | 'light';
  onUpdateContent?: (newContent: string) => void;
}

interface FileData {
  name: string;
  language: string;
  content: string;
}

export const CodeDetail: React.FC<CodePreviewProps> = ({ content, onClose, theme, onUpdateContent }) => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('code');
  const [copied, setCopied] = useState(false);
  const [iframeKey, setIframeKey] = useState(0); 
  const [showAIEditor, setShowAIEditor] = useState(false);
  const [editableContent, setEditableContent] = useState(content);
  
  useEffect(() => {
    setEditableContent(content);
  }, [content]);

  // Editor Options
  const [fontSize, setFontSize] = useState(14);
  const [wrapText, setWrapText] = useState(false);

  // --- 1. Parser: Memecah teks AI menjadi beberapa file ---
  const files = useMemo<FileData[]>(() => {
    const extractedFiles: FileData[] = [];
    
    // Regex untuk menangkap blok kode: ```lang [filename] ... ```
    const codeBlockRegex = /```(\w+)?(?:\s+([a-zA-Z0-9_.\-/]+))?[ \t]*\r?\n([\s\S]*?)(?:```|$)/g;
    let match;
    let found = false;

    while ((match = codeBlockRegex.exec(editableContent)) !== null) {
      found = true;
      const language = match[1] || 'plaintext';
      let filename = match[2];
      const codeContent = match[3].trim();

      if (!filename) {
          const firstLine = codeContent.split('\n')[0];
          if (firstLine.includes('index.html')) filename = 'index.html';
          else if (firstLine.includes('styles.css') || firstLine.includes('style.css')) filename = 'style.css';
          else if (firstLine.includes('script.js') || firstLine.includes('main.js')) filename = 'script.js';
          else {
              if (language === 'html') filename = 'index.html';
              else if (language === 'css') filename = 'style.css';
              else if (language === 'js' || language === 'javascript') filename = 'script.js';
              else if (language === 'python' || language === 'py') filename = 'main.py';
              else filename = `file-${extractedFiles.length + 1}.${language}`;
          }
      }

      extractedFiles.push({
        name: filename,
        language: language,
        content: codeContent
      });
    }

    if (!found) {
       extractedFiles.push({
           name: 'main.txt',
           language: 'text',
           content: editableContent
       });
    }

    return extractedFiles;
  }, [editableContent]);

  // --- 2. Preview Logic: Menggabungkan HTML/CSS/JS untuk Iframe ---
  const previewSrcDoc = useMemo(() => {
    const htmlFile = files.find(f => f.name.endsWith('.html') || f.language === 'html');
    const cssFile = files.find(f => f.name.endsWith('.css') || f.language === 'css');
    const jsFile = files.find(f => f.name.endsWith('.js') || f.language === 'javascript');

    if (!htmlFile && !cssFile && !jsFile) return '';

    let htmlContent = htmlFile ? htmlFile.content : '<div style="font-family:sans-serif; padding:20px; color:#666;">Preview requires HTML file</div>';
    
    if (cssFile) {
        if(htmlContent.includes('</head>')) {
            htmlContent = htmlContent.replace('</head>', `<style>${cssFile.content}</style></head>`);
        } else {
            htmlContent = `<style>${cssFile.content}</style>` + htmlContent;
        }
    }

    if (jsFile) {
        if(htmlContent.includes('</body>')) {
            htmlContent = htmlContent.replace('</body>', `<script>${jsFile.content}</script></body>`);
        } else {
            htmlContent = htmlContent + `<script>${jsFile.content}</script>`;
        }
    }

    return htmlContent;
  }, [files]);

  const handleCopy = () => {
    if (files[activeTab]) {
        navigator.clipboard.writeText(files[activeTab].content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }
  };

  const activeFile = files[activeTab] || { content: '', language: 'text', name: 'Unknown' };

  const rawTitleLine = editableContent.split('\n').find(line => line.trim().length > 0) || '';
  const title = rawTitleLine.replace(/<[^>]*>?/gm, '').replace(/^#+\s+/, '').replace(/\*\*/g, '').trim() || 'Data';

  const handleExportJson = async () => {
    const exportData = {
      format: 'code',
      content: editableContent
    };
    const encodedData = encodeAlinlabsData(exportData);
    const filename = generateFileName('Kode', title, 'alinlabs');
    
    await downloadFileAs(filename, encodedData);
  };

  return (
    <div className={`fixed inset-0 z-[60] flex flex-col animate-in fade-in duration-300 ${
      theme === 'dark' ? 'bg-[#0f172a] text-slate-200' : 'bg-slate-100 text-slate-800'
    }`}>
      
      {/* --- HEADER --- */}
      <HeaderDetail
        theme={theme}
        title="Web Studio"
        icon={viewMode === 'preview' ? Monitor : Code}
        onClose={onClose}
        subtitle={`${files.length} Files`}
        showCopy={viewMode === 'code'}
        isCopied={copied}
        onCopy={handleCopy}
        showRevisi={true}
        isRevisiOpen={showAIEditor}
        onRevisiToggle={() => setShowAIEditor(!showAIEditor)}
        showExportJson={true}
        onExportJson={handleExportJson}
        documentContext={editableContent}
        middleContent={null}
        rightContent={
          <div className={`flex items-center p-1 rounded-lg border ${theme === 'dark' ? 'bg-[#161b22] border-white/10' : 'bg-slate-200/50 border-slate-200'}`}>
             <button
                onClick={() => setViewMode('preview')}
                className={`flex items-center gap-2 px-3 py-1.5 md:px-4 text-xs font-semibold rounded-md transition-all ${
                  viewMode === 'preview' 
                    ? (theme === 'dark' ? 'bg-[#21262d] text-white shadow-sm' : 'bg-white text-indigo-700 shadow-sm') 
                    : (theme === 'dark' ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700')
                }`}
             >
                 <Monitor size={14} /> <span className="hidden sm:inline">Preview</span>
             </button>
             <button
                onClick={() => setViewMode('code')}
                className={`flex items-center gap-2 px-3 py-1.5 md:px-4 text-xs font-semibold rounded-md transition-all ${
                  viewMode === 'code' 
                    ? (theme === 'dark' ? 'bg-[#21262d] text-white shadow-sm' : 'bg-white text-indigo-700 shadow-sm') 
                    : (theme === 'dark' ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700')
                }`}
             >
                 <Code size={14} /> <span className="hidden sm:inline">Code</span>
             </button>
           </div>
        }
      />

      {/* --- MAIN BODY --- */}
      <div className="flex-1 flex overflow-hidden relative">
         
         {/* PREVIEW MODE */}
         {viewMode === 'preview' && (
           <div className={`flex-1 flex flex-col ${theme === 'dark' ? 'bg-white' : 'bg-white'}`}>
              {previewSrcDoc ? (
                <div className="relative w-full h-full">
                  <iframe
                      key={iframeKey}
                      srcDoc={previewSrcDoc}
                      title="preview"
                      className="w-full h-full border-0 bg-white"
                      sandbox="allow-scripts allow-same-origin"
                  />
                  {!previewSrcDoc.includes('</html>') && (
                     <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm z-50">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
                        <p className="text-slate-600 font-medium animate-pulse">Merender UI Component...</p>
                        <p className="text-xs text-slate-400 mt-2">Menunggu seluruh file HTML selesai dimuat</p>
                     </div>
                  )}
                </div>
             ) : (
                <div className={`flex-1 flex flex-col items-center justify-center p-8 text-center ${
                    theme === 'dark' ? 'bg-[#1e293b] text-slate-500' : 'bg-[#FCFCFC] text-slate-400'
                }`}>
                    <Layout size={64} className="mb-4 opacity-50" />
                    <h3 className="text-lg font-semibold mb-2 text-slate-700 dark:text-slate-300">Preview Tidak Tersedia</h3>
                    <p className="max-w-md">
                        Mode preview statis membutuhkan setidaknya sebuah file HTML (index.html). Jika ini merupakan project React/Node.js, silakan pindah ke mode Code untuk melihat atau menyalin source codenya.
                    </p>
                </div>
             )}
           </div>
         )}

         {/* CODE MODE */}
         {viewMode === 'code' && (
           <div className={`flex-1 flex flex-col min-w-0 ${theme === 'dark' ? 'bg-[#0d1117]' : 'bg-slate-50'}`}>
             {/* Horizontal Tabs */}
             <div className={`flex overflow-x-auto scrollbar-hide border-b ${theme === 'dark' ? 'border-white/10 bg-[#161b22]' : 'border-slate-200 bg-slate-100'}`}>
                {files.map((file, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveTab(idx)}
                      className={`flex items-center gap-2 px-5 py-3 text-xs font-mono transition-all whitespace-nowrap border-b-2 ${
                         activeTab === idx
                         ? (theme === 'dark' ? 'border-indigo-500 text-white bg-[#0d1117]' : 'border-indigo-600 text-indigo-900 bg-slate-50')
                         : (theme === 'dark' ? 'border-transparent text-slate-400 hover:bg-[#2a2d2e] hover:text-slate-300' : 'border-transparent text-slate-500 hover:bg-slate-200 hover:text-slate-700')
                      }`}
                    >
                       <FileCode size={14} className={activeTab === idx ? (theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600') : 'opacity-60'} />
                       {file.name}
                    </button>
                ))}
             </div>

             {/* Code Editor Area */}
             <div className={`flex-1 flex flex-col min-h-0 ${theme === 'dark' ? 'bg-[#0d1117]' : 'bg-[#1e1e1e]'}`}>
               <div className="flex-1 overflow-auto custom-scrollbar">
                  <SyntaxHighlighter
                    language={activeFile.language}
                    style={vscDarkPlus}
                    showLineNumbers={true}
                    wrapLines={wrapText}
                    wrapLongLines={wrapText}
                    customStyle={{
                      margin: 0,
                      padding: '1rem',
                      fontSize: `${fontSize}px`,
                      background: 'transparent',
                      minHeight: '100%',
                    }}
                    lineNumberStyle={{
                      minWidth: '3.5em',
                      paddingRight: '1em',
                      color: '#858585',
                      textAlign: 'right'
                    }}
                  >
                    {activeFile.content}
                  </SyntaxHighlighter>
               </div>
             </div>
           </div>
         )}

        {/* Prompter Sidebar */}
        {showAIEditor && (
            <div className={`animate-in slide-in-from-right-8 flex flex-col w-full md:w-80 lg:w-[400px] flex-shrink-0 border-l shadow-2xl z-20 transition-all duration-300 ${
                theme === 'dark' ? 'border-white/10 bg-[#1c1c1e]' : 'border-slate-100 bg-white/90 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)]'
            }`}>
              <div className="sticky top-0 p-4 border-b z-10 backdrop-blur-md flex justify-between items-center" style={{ backgroundColor: theme === 'dark' ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.9)' }}>
                 <div className="flex items-center gap-2">
                    <Sparkles size={16} className={`animate-pulse ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`} />
                    <h3 className="font-semibold text-sm">Revisi AI</h3>
                 </div>
                 <button onClick={() => setShowAIEditor(false)} className={`p-1 rounded-md ${theme === 'dark' ? 'hover:bg-[#2c2c2e]' : 'hover:bg-slate-100'}`}>
                    <X size={16} />
                 </button>
              </div>
              <div className="flex-1 p-4 md:p-6 flex flex-col overflow-y-auto">
                <Prompter 
                    show={showAIEditor}
                    theme={theme} 
                    content={editableContent} 
                    onUpdateContent={(newContent) => {
                        setEditableContent(newContent);
                        if (onUpdateContent) onUpdateContent(newContent);
                    }} 
                />
              </div>
            </div>
        )}

      </div>
    </div>
  );
};

